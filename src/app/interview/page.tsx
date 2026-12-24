
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  Activity,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  ChevronRight,
  Clock3,
  Lightbulb,
  LoaderCircle,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  RotateCcw,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const questions = [
  {
    category: "Introduction",
    difficulty: "Easy",
    question:
      "Tell me about yourself and walk me through your background.",
    guidance:
      "Give a concise introduction covering your education, experience, key skills, and what brings you to this opportunity.",
  },
  {
    category: "Behavioural",
    difficulty: "Medium",
    question:
      "Tell me about a challenging situation you faced and how you handled it.",
    guidance:
      "Consider using the STAR method: Situation, Task, Action, and Result.",
  },
  {
    category: "Problem Solving",
    difficulty: "Medium",
    question:
      "How do you approach a problem when you don't immediately know the solution?",
    guidance:
      "Explain how you break down a problem, research possible solutions, and evaluate your approach.",
  },
  {
    category: "Career Goals",
    difficulty: "Easy",
    question:
      "Where do you see yourself professionally in the next three to five years?",
    guidance:
      "Connect your goals with the skills you want to develop and the direction of your career.",
  },
];

type RobotProps = {
  speaking: boolean;
};

function InterviewRobot({ speaking }: RobotProps) {
  const group = useRef<THREE.Group>(null);
  const gltf = useGLTF("/models/interview-robot.glb");

  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  const { actions, names } = useAnimations(gltf.animations, group);

  const placement = useMemo(() => {
    scene.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    bounds.getSize(size);
    bounds.getCenter(center);

    const targetHeight = 4.5;
    const scale = size.y > 0 ? targetHeight / size.y : 1;

    return {
      scale,
      position: [
        -center.x * scale,
        -bounds.min.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [scene]);

  useEffect(() => {
    if (!names.length) return;

    const preferredAnimation = names.find((name) =>
      /idle|stand|rest|breath/i.test(name)
    );

    const animationName = preferredAnimation ?? names[0];
    const action = actions[animationName];

    if (action) {
      action.reset().fadeIn(0.5).play();

      return () => {
        action.fadeOut(0.3);
      };
    }
  }, [actions, names]);

  return (
    <group ref={group} position={[0, -1.8, 0]}>
      <primitive
        object={scene}
        scale={placement.scale}
        position={placement.position}
      />
    </group>
  );
}

function RobotStage({ speaking }: RobotProps) {
  return (
    <div className="relative h-[900px] w-full overflow-hidden sm:h-[900px] lg:h-[580px]">
      <div className="pointer-events-none absolute left-1/2 top-[48%] h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00FF88]/[0.07] blur-[100px]" />

      <div className="pointer-events-none absolute left-1/2 top-[48%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00FF88]/10" />

      <div className="pointer-events-none absolute bottom-8 left-1/2 h-10 w-[65%] -translate-x-1/2 rounded-[50%] bg-[#00FF88]/10 blur-2xl" />

      <Canvas
        camera={{
          position: [0, 2.2, 9],
          fov: 38,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 1.8]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.8} />
        <directionalLight
          position={[3, 6, 5]}
          intensity={2.5}
          color="#e7fff4"
        />
        <pointLight
          position={[-4, 2, 2]}
          intensity={18}
          color="#00FF88"
        />
        <pointLight
          position={[4, 2, -2]}
          intensity={12}
          color="#3478FF"
        />

        <Suspense fallback={null}>
          <InterviewRobot speaking={speaking} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>

      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#222A34] bg-[#080D14]/90 px-4 py-2 text-[10px] font-semibold tracking-[0.2em] text-[#A1A7B3]">
        INTERVIEW.AI <span className="mx-2 text-[#00FF88]">/</span> AI
        INTERVIEWER
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export default function InterviewPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [micError, setMicError] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStream = useRef<MediaStream | null>(null);
  const micStream = useRef<MediaStream | null>(null);

  const question = questions[currentQuestion];

  useEffect(() => {
    if (ended) return;

    const timer = window.setInterval(() => {
      setElapsed((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [ended]);

  useEffect(() => {
    if (videoRef.current && cameraStream.current) {
      videoRef.current.srcObject = cameraStream.current;
    }
  }, [cameraEnabled]);

  useEffect(() => {
    return () => {
      cameraStream.current?.getTracks().forEach((track) => track.stop());
      micStream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const enableCamera = useCallback(async () => {
    if (cameraEnabled) {
      cameraStream.current?.getTracks().forEach((track) => track.stop());
      cameraStream.current = null;
      setCameraEnabled(false);
      setCameraError("");
      return;
    }

    try {
      setCameraError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      cameraStream.current = stream;
      setCameraEnabled(true);
    } catch {
      setCameraError(
        "Camera access was unavailable. Check your browser permissions."
      );
    }
  }, [cameraEnabled]);

  const enableMicrophone = useCallback(async () => {
    if (micEnabled) {
      micStream.current?.getTracks().forEach((track) => track.stop());
      micStream.current = null;
      setMicEnabled(false);
      setMicError("");
      return;
    }

    try {
      setMicError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      micStream.current = stream;
      setMicEnabled(true);
    } catch {
      setMicError(
        "Microphone access was unavailable. You can still answer using text."
      );
    }
  }, [micEnabled]);

  const submitAnswer = () => {
    if (!answer.trim() || processing || ended) return;

    setProcessing(true);
    setFeedback("");

    window.setTimeout(() => {
      setProcessing(false);
      setSubmittedCount((count) => count + 1);
      setFeedback(
        "Response received. In the connected AI version, your answer will be evaluated for relevance, clarity, structure, and completeness."
      );
    }, 1600);
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setAnswer("");
      setHintLevel(0);
      setShowHint(false);
      setFeedback("");
    } else {
      setEnded(true);
    }
  };

  const repeatQuestion = () => {
    setSpeaking(true);
    window.setTimeout(() => setSpeaking(false), 1800);
  };

  const revealHint = () => {
    setHintLevel((previous) => Math.min(previous + 1, 3));
    setShowHint(true);
  };

  const endInterview = () => {
    setEnded(true);
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    micStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
    micStream.current = null;
    setCameraEnabled(false);
    setMicEnabled(false);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#050608] text-white">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 border-b border-[#222A34] bg-[#050608]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <a href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-[-0.06em]">
              INTERVIEW<span className="text-[#00FF88]">.AI</span>
            </span>
          </a>

          <div className="hidden items-center gap-5 text-xs text-[#A1A7B3] sm:flex">
            <span className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  ended ? "bg-[#707783]" : "bg-[#00FF88]"
                }`}
              />
              {ended ? "SESSION ENDED" : "SESSION IN PROGRESS"}
            </span>
            <span className="h-4 w-px bg-[#222A34]" />
            <span className="flex items-center gap-2 tabular-nums">
              <Clock3 size={14} />
              {formatTime(elapsed)}
            </span>
          </div>

          <button
            onClick={endInterview}
            disabled={ended}
            className="rounded-lg border border-[#FF5555]/30 px-4 py-2 text-xs font-semibold text-[#FF7777] transition hover:bg-[#FF5555]/10 disabled:opacity-40"
          >
            End Interview
          </button>
        </div>
      </header>

      {/* SESSION PROGRESS */}
      <div className="border-b border-[#222A34] bg-[#080D14]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-7 lg:px-10">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#707783]">
              MOCK INTERVIEW SESSION
            </p>
            <p className="mt-1 truncate text-sm font-semibold">
              General Interview Practice
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-xs text-[#707783] sm:inline">
              QUESTION
            </span>
            <span className="text-sm font-bold tabular-nums text-[#00FF88]">
              {String(currentQuestion + 1).padStart(2, "0")}
              <span className="mx-1 text-[#707783]">/</span>
              {String(questions.length).padStart(2, "0")}
            </span>
            <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#222A34] sm:block">
              <div
                className="h-full rounded-full bg-[#00FF88] transition-all"
                style={{
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN INTERVIEW AREA */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-4 py-6 sm:px-7 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-7 lg:px-10 lg:py-8">
        {/* LEFT: ROBOT AND QUESTION */}
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-2xl border border-[#222A34] bg-[#080D14]">
            <div className="absolute left-5 top-5 z-10 flex items-center gap-2 rounded-full border border-[#222A34] bg-[#0D1118]/90 px-3 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#00FF88]" />
              <span className="text-[10px] font-semibold tracking-[0.15em] text-[#A1A7B3]">
                AI INTERVIEWER ONLINE
              </span>
            </div>

            <div className="absolute right-5 top-5 z-10 flex items-center gap-2 text-[10px] text-[#707783]">
              <ShieldCheck size={14} className="text-[#00FF88]" />
              PRIVATE SESSION
            </div>

            <RobotStage speaking={speaking} />

            <div className="border-t border-[#222A34] bg-[#0D1118]/80 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">AI Interviewer</p>
                  <p className="mt-1 text-xs text-[#707783]">
                    {speaking
                      ? "Playing question..."
                      : processing
                        ? "Analyzing your response..."
                        : "Listening to your response"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-[#222A34] px-2.5 py-1.5 text-[10px] text-[#A1A7B3]">
                    {question.category}
                  </span>
                  <span className="rounded-md border border-[#222A34] px-2.5 py-1.5 text-[10px] text-[#A1A7B3]">
                    {question.difficulty}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* QUESTION CARD */}
          <div className="mt-5 rounded-2xl border border-[#222A34] bg-[#0D1118] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-[#00FF88]">
                <Activity size={15} />
                CURRENT QUESTION
              </div>

              <button
                onClick={repeatQuestion}
                className="flex items-center gap-2 rounded-lg border border-[#222A34] px-3 py-2 text-xs text-[#A1A7B3] transition hover:border-[#00FF88]/40 hover:text-white"
              >
                <RotateCcw size={13} />
                Repeat question
              </button>
            </div>

            <h1 className="mt-5 text-xl font-semibold leading-relaxed tracking-[-0.025em] sm:text-2xl">
              {question.question}
            </h1>

            {captionsEnabled && (
              <p className="mt-4 border-l-2 border-[#00FF88]/50 pl-3 text-sm leading-6 text-[#A1A7B3]">
                Take your time. Structure your response clearly and use
                specific examples where possible.
              </p>
            )}

            {/* HINTS */}
            <div className="mt-6 border-t border-[#222A34] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Lightbulb size={16} className="text-[#F4B942]" />
                  Need a hint?
                </div>

                <button
                  onClick={revealHint}
                  disabled={hintLevel >= 3 || processing || ended}
                  className="rounded-lg border border-[#F4B942]/30 px-3 py-2 text-xs font-semibold text-[#F4B942] transition hover:bg-[#F4B942]/10 disabled:opacity-40"
                >
                  {hintLevel === 0
                    ? "Get a hint"
                    : hintLevel < 3
                      ? "Show next hint"
                      : "All hints revealed"}
                </button>
              </div>

              {showHint && (
                <div className="mt-4 rounded-xl border border-[#F4B942]/20 bg-[#F4B942]/[0.05] p-4">
                  <p className="text-[10px] font-bold tracking-[0.15em] text-[#F4B942]">
                    HINT LEVEL {hintLevel}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#A1A7B3]">
                    {hintLevel === 1
                      ? "Start by identifying the main point you want the interviewer to understand."
                      : hintLevel === 2
                        ? "Think about the context, what you needed to achieve, and the specific actions you took."
                        : question.guidance}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RESPONSE AREA */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitAnswer();
            }}
            className="mt-5 rounded-2xl border border-[#222A34] bg-[#0D1118] p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Your response</h2>
                <p className="mt-1 text-xs text-[#707783]">
                  Write your answer below or use your microphone.
                </p>
              </div>

              <span className="text-[10px] text-[#707783]">
                TEXT RESPONSE
              </span>
            </div>

            <textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              disabled={processing || ended}
              rows={5}
              placeholder="Start typing your answer here..."
              className="mt-5 w-full resize-y rounded-xl border border-[#222A34] bg-[#080D14] p-4 text-sm leading-7 text-white outline-none transition placeholder:text-[#555E6B] focus:border-[#00FF88]/50 disabled:opacity-50"
            />

            {feedback && (
              <div className="mt-4 rounded-xl border border-[#00FF88]/20 bg-[#00FF88]/[0.05] p-4 text-xs leading-6 text-[#A1A7B3]">
                <div className="mb-1 flex items-center gap-2 font-semibold text-[#00FF88]">
                  <Check size={14} />
                  Response submitted
                </div>
                {feedback}
              </div>
            )}

            {processing && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#3478FF]/20 bg-[#3478FF]/[0.05] p-4 text-xs text-[#A1A7B3]">
                <LoaderCircle
                  size={16}
                  className="animate-spin text-[#3478FF]"
                />
                ANALYZING YOUR RESPONSE...
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[10px] text-[#707783]">
                {answer.trim().length} characters
              </p>

              <button
                type="submit"
                disabled={!answer.trim() || processing || ended}
                className="flex items-center gap-2 rounded-xl bg-[#00FF88] px-5 py-3 text-xs font-bold text-[#050608] transition hover:bg-[#00e67a] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {processing ? "Processing..." : "Submit response"}
                <Send size={14} />
              </button>
            </div>

            {feedback && (
              <button
                type="button"
                onClick={nextQuestion}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#00FF88]/30 py-3 text-sm font-semibold text-[#00FF88] transition hover:bg-[#00FF88]/[0.06]"
              >
                {currentQuestion === questions.length - 1
                  ? "Finish interview"
                  : "Continue to next question"}
                <ArrowRight size={16} />
              </button>
            )}
          </form>
        </div>

        {/* RIGHT: TOOLS AND CAMERA */}
        <aside className="flex flex-col gap-5">
          {/* CAMERA PREVIEW */}
          <div className="overflow-hidden rounded-2xl border border-[#222A34] bg-[#0D1118]">
            <div className="flex items-center justify-between border-b border-[#222A34] px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Camera size={15} className="text-[#00FF88]" />
                Your camera
              </div>
              <span className="text-[10px] text-[#707783]">
                {cameraEnabled ? "CAMERA ON" : "CAMERA OFF"}
              </span>
            </div>

            <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[#080D14]">
              {cameraEnabled ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-[#707783]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#222A34] bg-[#121923]">
                    <CameraOff size={22} />
                  </div>
                  <span className="text-xs">Camera is turned off</span>
                </div>
              )}

              {cameraEnabled && (
                <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00FF88]" />
                  LIVE PREVIEW
                </span>
              )}
            </div>

            <div className="p-3">
              <button
                onClick={enableCamera}
                className={`flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-semibold transition ${
                  cameraEnabled
                    ? "border-[#FF5555]/30 text-[#FF7777] hover:bg-[#FF5555]/10"
                    : "border-[#222A34] text-[#A1A7B3] hover:border-[#00FF88]/40 hover:text-white"
                }`}
              >
                {cameraEnabled ? (
                  <>
                    <CameraOff size={14} /> Turn camera off
                  </>
                ) : (
                  <>
                    <Camera size={14} /> Enable camera
                  </>
                )}
              </button>

              {cameraError && (
                <p className="mt-2 text-xs leading-5 text-[#FF7777]">
                  {cameraError}
                </p>
              )}
            </div>
          </div>

          {/* INTERVIEW CONTROLS */}
          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Settings2 size={16} className="text-[#00FF88]" />
              Interview controls
            </div>

            <div className="mt-5 space-y-3">
              <button
                onClick={enableMicrophone}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 transition ${
                  micEnabled
                    ? "border-[#00FF88]/30 bg-[#00FF88]/[0.05]"
                    : "border-[#222A34] hover:border-[#00FF88]/30"
                }`}
              >
                <span className="flex items-center gap-3">
                  {micEnabled ? (
                    <Mic size={17} className="text-[#00FF88]" />
                  ) : (
                    <MicOff size={17} className="text-[#A1A7B3]" />
                  )}
                  <span className="text-xs font-semibold">Microphone</span>
                </span>
                <span className="text-[10px] text-[#707783]">
                  {micEnabled ? "ON" : "OFF"}
                </span>
              </button>

              {micError && (
                <p className="text-xs leading-5 text-[#FF7777]">
                  {micError}
                </p>
              )}

              <button
                onClick={() => setMuted((previous) => !previous)}
                className="flex w-full items-center justify-between rounded-xl border border-[#222A34] p-3.5 transition hover:border-[#00FF88]/30"
              >
                <span className="flex items-center gap-3">
                  {muted ? (
                    <VolumeX size={17} className="text-[#A1A7B3]" />
                  ) : (
                    <Volume2 size={17} className="text-[#A1A7B3]" />
                  )}
                  <span className="text-xs font-semibold">
                    Interviewer audio
                  </span>
                </span>
                <span className="text-[10px] text-[#707783]">
                  {muted ? "MUTED" : "ON"}
                </span>
              </button>

              <button
                onClick={() => setCaptionsEnabled((previous) => !previous)}
                className="flex w-full items-center justify-between rounded-xl border border-[#222A34] p-3.5 transition hover:border-[#00FF88]/30"
              >
                <span className="flex items-center gap-3">
                  <Monitor size={17} className="text-[#A1A7B3]" />
                  <span className="text-xs font-semibold">Question captions</span>
                </span>
                <span className="text-[10px] text-[#707783]">
                  {captionsEnabled ? "ON" : "OFF"}
                </span>
              </button>
            </div>
          </div>

          {/* SESSION DETAILS */}
          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles size={16} className="text-[#00FF88]" />
              Session overview
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#707783]">Questions</span>
                <span className="text-xs font-semibold tabular-nums">
                  {currentQuestion + 1} / {questions.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-[#707783]">Responses submitted</span>
                <span className="text-xs font-semibold tabular-nums">
                  {submittedCount}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-[#707783]">Time elapsed</span>
                <span className="text-xs font-semibold tabular-nums">
                  {formatTime(elapsed)}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-[#222A34] pt-4">
              <p className="flex items-center gap-2 text-[10px] leading-5 text-[#707783]">
                <ShieldCheck size={14} className="shrink-0 text-[#00FF88]" />
                Your camera and microphone remain under your control.
              </p>
            </div>
          </div>

          <p className="px-2 text-center text-[10px] leading-5 text-[#555E6B]">
            INTERVIEW.AI PREVIEW · AI evaluation and voice conversation will
            be connected in a later development phase.
          </p>
        </aside>
      </section>

      {/* END INTERVIEW OVERLAY */}
      {ended && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-[#222A34] bg-[#0D1118] p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#00FF88]/20 bg-[#00FF88]/10">
              <Check size={25} className="text-[#00FF88]" />
            </div>

            <h2 className="mt-5 text-2xl font-bold tracking-tight">
              Interview completed
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#A1A7B3]">
              Your practice session has ended. Detailed AI feedback and
              performance analysis will be available when the results system
              is connected.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#222A34] bg-[#080D14] p-4">
                <p className="text-xs text-[#707783]">Time spent</p>
                <p className="mt-2 text-xl font-bold tabular-nums">
                  {formatTime(elapsed)}
                </p>
              </div>

              <div className="rounded-xl border border-[#222A34] bg-[#080D14] p-4">
                <p className="text-xs text-[#707783]">Responses</p>
                <p className="mt-2 text-xl font-bold tabular-nums">
                  {submittedCount}
                </p>
              </div>
            </div>

            <a
              href="/"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00FF88] py-3.5 text-sm font-bold text-[#050608] transition hover:bg-[#00e67a]"
            >
              Back to homepage
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      )}
    </main>
  );
}

useGLTF.preload("/models/interview-robot.glb");
