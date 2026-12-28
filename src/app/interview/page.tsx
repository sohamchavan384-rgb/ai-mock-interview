
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";

import { GoogleGenAI, InteractionWebRTCTransport } from "@google/genai";

import {
  AVATARS,
  type TalkingAvatar,
} from "@interviewflowai/talking-avatar";

import { TalkingAvatarView } from "@interviewflowai/talking-avatar/react";

import {
  Activity,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  Clock3,
  LoaderCircle,
  Maximize2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type InterviewQuestion = {
  category: string;
  difficulty: string;
  question: string;
  guidance: string;
};

type HistoryItem = {
  role: "interviewer" | "candidate";
  text: string;
};

type FinalEvaluation = {
  score?: number;
  feedback?: string;
  strengths?: string[];
  improvements?: string[];
  overallFeedback?: string;
};

type LiveSession = {
  send: (text: string) => Promise<unknown>;
  receive: () => AsyncIterable<unknown>;
  complete: () => Promise<unknown>;
  transport?: {
    setAudioEnabled: (enabled: boolean) => void;
  };
};

const initialQuestions: InterviewQuestion[] = [
  {
    category: "Introduction",
    difficulty: "Easy",
    question: "Tell me about yourself and walk me through your background.",
    guidance: "Cover your education, experience, skills, and career interests.",
  },
  {
    category: "Behavioural",
    difficulty: "Medium",
    question: "Tell me about a challenging situation you faced and how you handled it.",
    guidance: "Consider using the STAR method: Situation, Task, Action, Result.",
  },
  {
    category: "Problem Solving",
    difficulty: "Medium",
    question: "How do you approach a problem when you don't immediately know the solution?",
    guidance: "Explain how you break down problems and evaluate possible solutions.",
  },
  {
    category: "Career Goals",
    difficulty: "Easy",
    question: "Where do you see yourself professionally in the next three to five years?",
    guidance: "Connect your goals with the skills you want to develop.",
  },
];

/* =========================================================
   AVATAR STAGE
========================================================= */

type AvatarStageProps = {
  avatarRef: RefObject<TalkingAvatar | null>;
  speaking: boolean;
  audioEnabled: boolean;
  voiceStatus: string;
  candidateName: string;
  onCandidateNameChange: (name: string) => void;
  onStart: () => void;
};

function AvatarStage({
  avatarRef,
  speaking,
  audioEnabled,
  voiceStatus,
  candidateName,
  onCandidateNameChange,
  onStart,
}: AvatarStageProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await stageRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement);

    document.addEventListener("fullscreenchange", update);

    return () => {
      document.removeEventListener("fullscreenchange", update);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={`relative w-full overflow-hidden bg-[#080D14] ${
        fullscreen ? "h-screen" : "h-[650px] sm:h-[760px] lg:h-[900px]"
      }`}
    >
      <div className="pointer-events-none absolute left-1/2 top-[48%] h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00FF88]/10 blur-[110px]" />

      <div className="absolute inset-0">
        <TalkingAvatarView
          ref={avatarRef}
          avatarUrl={AVATARS.male}
          onError={(error) => console.error("Avatar error:", error)}
          className="h-full w-full"
          style={{
            width: "100%",
            height: "100%",
            background: "transparent",
          }}
        />
      </div>

      <div className="absolute left-5 top-5 z-10 flex items-center gap-2 rounded-full border border-[#222A34] bg-[#080D14]/90 px-3 py-2">
        <span
          className={`h-2 w-2 rounded-full ${
            speaking ? "animate-pulse bg-[#00FF88]" : "bg-[#707783]"
          }`}
        />
        <span className="text-[10px] font-semibold tracking-widest text-[#A1A7B3]">
          {speaking ? "INTERVIEWER SPEAKING" : "AI INTERVIEWER"}
        </span>
      </div>

      <button
        onClick={toggleFullscreen}
        className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-[#303B47] bg-[#080D14]/90 text-[#A1A7B3] hover:text-[#00FF88]"
        title="Toggle fullscreen"
      >
        <Maximize2 size={16} />
      </button>

      {!audioEnabled && (
        <div className="absolute bottom-10 left-1/2 z-20 w-[calc(100%-32px)] max-w-sm -translate-x-1/2 rounded-2xl border border-[#00FF88]/20 bg-[#080D14]/95 p-5 text-left shadow-2xl sm:bottom-16 sm:p-6">
          <div className="flex items-center justify-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#00FF88]/20 bg-[#00FF88]/10">
              <Volume2 size={21} className="text-[#00FF88]" />
            </div>
          </div>

          <p className="mt-3 text-center text-base font-semibold">
            Welcome to your interview
          </p>

          <p className="mt-2 text-center text-xs leading-5 text-[#A1A7B3]">
            Enter your name to personalize your interview experience.
          </p>

          <label
            htmlFor="candidate-name"
            className="mt-4 block text-xs font-semibold text-[#C1C7D0]"
          >
            Your name
          </label>

          <input
            id="candidate-name"
            type="text"
            autoComplete="name"
            maxLength={80}
            required
            value={candidateName}
            onChange={(event) => onCandidateNameChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && candidateName.trim()) {
                event.preventDefault();
                onStart();
              }
            }}
            placeholder="Enter your full name"
            className="mt-2 w-full rounded-xl border border-[#303B47] bg-[#0D1118] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#68717E] focus:border-[#00FF88]/60"
          />

          <button
            type="button"
            onClick={onStart}
            disabled={!candidateName.trim()}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00FF88] py-3 text-xs font-bold text-[#050608] transition hover:bg-[#00e67a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Volume2 size={15} />
            Start My Interview
          </button>

          <p className="mt-3 text-center text-[10px] leading-4 text-[#707783]">
            Your interviewer will address you by name.
          </p>
        </div>
      )}

      {audioEnabled && (
        <div className="absolute bottom-6 left-1/2 z-10 max-w-[90%] -translate-x-1/2 rounded-full border border-[#303B47] bg-[#080D14]/90 px-4 py-2.5 text-center text-[10px] font-semibold tracking-wider text-[#A1A7B3]">
          {voiceStatus}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function getEventText(event: Record<string, unknown>) {
  const value = event.delta ?? event.text ?? event.transcript;
  return typeof value === "string" ? value : "";
}

function getEventType(event: Record<string, unknown>) {
  return String(event.event_type ?? event.type ?? "");
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/* =========================================================
   MAIN INTERVIEW PAGE
========================================================= */

export default function InterviewPage() {
  const [candidateName, setCandidateName] = useState("");
  const [questions, setQuestions] = useState(initialQuestions);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const [speaking, setSpeaking] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("READY TO CONNECT");
  const [voiceError, setVoiceError] = useState("");

  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [micError, setMicError] = useState("");

  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [muted, setMuted] = useState(false);

  const [ended, setEnded] = useState(false);
  const [ending, setEnding] = useState(false);
  const [evaluationLoading, setEvaluationLoading] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [liveCaption, setLiveCaption] = useState("");

  const [hintQuestion, setHintQuestion] = useState("");
  const [hint, setHint] = useState("");
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState("");

  const [finalEvaluation, setFinalEvaluation] =
    useState<FinalEvaluation | null>(null);
  const [evaluationError, setEvaluationError] = useState("");

  const avatarRef = useRef<TalkingAvatar | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const cameraStream = useRef<MediaStream | null>(null);
  const micStream = useRef<MediaStream | null>(null);
  const remoteAudioTrack = useRef<MediaStreamTrack | null>(null);

  const transportRef = useRef<InteractionWebRTCTransport | null>(null);
  const sessionRef = useRef<LiveSession | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const historyRef = useRef<HistoryItem[]>([]);
  const receiveActive = useRef(false);
  const endingRef = useRef(false);
  const outputTranscriptRef = useRef("");
  const inputTranscriptRef = useRef("");

  const addHistory = useCallback((item: HistoryItem) => {
    historyRef.current = [...historyRef.current, item];
  }, []);

  /* -------------------------------------------------------
     TIMER
  ------------------------------------------------------- */

  useEffect(() => {
    if (ended) return;

    const timer = window.setInterval(() => {
      setElapsed((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [ended]);

  /* -------------------------------------------------------
     CAMERA PREVIEW
  ------------------------------------------------------- */

  useEffect(() => {
    if (videoRef.current && cameraStream.current) {
      videoRef.current.srcObject = cameraStream.current;
    }
  }, [cameraEnabled]);

  /* -------------------------------------------------------
     LIVE EVENT HANDLING
  ------------------------------------------------------- */

  const handleLiveEvent = useCallback(
    (rawEvent: unknown) => {
      if (!rawEvent || typeof rawEvent !== "object") return;

      const event = rawEvent as Record<string, unknown>;
      const type = getEventType(event);
      const text = getEventText(event);

      if (type.includes("output.transcript.start")) {
        outputTranscriptRef.current = "";
        setSpeaking(true);
        setProcessing(false);
        setVoiceStatus("INTERVIEWER SPEAKING");
      }

      if (
        type.includes("output.transcript.delta") ||
        type.includes("output.transcription.delta")
      ) {
        if (text) {
          outputTranscriptRef.current += text;
          setLiveCaption(outputTranscriptRef.current);
        }

        setSpeaking(true);
        setProcessing(false);
      }

      if (
        type.includes("output.transcript.stop") ||
        type.includes("output.transcription.stop")
      ) {
        const transcript = outputTranscriptRef.current.trim();

        setSpeaking(false);
        setVoiceStatus("LISTENING FOR YOUR RESPONSE");

        if (transcript) {
          addHistory({
            role: "interviewer",
            text: transcript,
          });

          setQuestions((previous) => {
            const next = [
              ...previous,
              {
                category: "Adaptive Interview",
                difficulty: "Adaptive",
                question: transcript,
                guidance:
                  "Respond naturally. Use specific examples where relevant.",
              },
            ];

            setCurrentQuestion(next.length - 1);
            return next;
          });
        }
      }

      if (
        type.includes("input.transcript.start") ||
        type.includes("input.transcription.start")
      ) {
        inputTranscriptRef.current = "";
      }

      if (
        type.includes("input.transcript.delta") ||
        type.includes("input.transcription.delta")
      ) {
        if (text) {
          inputTranscriptRef.current += text;
          setLiveCaption(inputTranscriptRef.current);
        }
      }

      if (
        type.includes("input.transcript.stop") ||
        type.includes("input.transcription.stop")
      ) {
        const transcript = inputTranscriptRef.current.trim();

        if (transcript) {
          addHistory({
            role: "candidate",
            text: transcript,
          });

          setSubmittedCount((count) => count + 1);
        }
      }

      if (type.includes("output.interrupted")) {
        setSpeaking(false);
        setVoiceStatus("LISTENING FOR YOUR RESPONSE");
      }

      if (type.includes("interaction.requires_reconnection")) {
        setVoiceStatus("RECONNECTING...");
        setVoiceError(
          "The connection needs to be restored. Please restart the interviewer."
        );
      }

      if (type.includes("error")) {
        const message =
          typeof event.message === "string"
            ? event.message
            : "The interviewer reported an error.";

        setVoiceError(message);
        setVoiceStatus("CONNECTION ERROR");
        setProcessing(false);
      }

      if (type.includes("interaction.completed")) {
        setSpeaking(false);
        setVoiceStatus("INTERVIEW COMPLETED");
      }
    },
    [addHistory]
  );

  /* -------------------------------------------------------
     LIVE EVENT RECEIVER
  ------------------------------------------------------- */

  const receiveLiveEvents = useCallback(
    async (session: LiveSession) => {
      if (receiveActive.current) return;

      receiveActive.current = true;

      try {
        for await (const event of session.receive()) {
          handleLiveEvent(event);
        }
      } catch (error) {
        if (!endingRef.current) {
          console.error("Live receive error:", error);

          setVoiceError(
            error instanceof Error
              ? error.message
              : "The interviewer connection was interrupted."
          );

          setVoiceStatus("CONNECTION INTERRUPTED");
        }
      } finally {
        receiveActive.current = false;
      }
    },
    [handleLiveEvent]
  );

  /* -------------------------------------------------------
     START INTERVIEW
  ------------------------------------------------------- */

  const startInterview = useCallback(async () => {
    if (audioEnabled || voiceLoading || ended || ending) return;

    const name = candidateName.trim();
    if (!name) return;

    // Reset the end guard for this session.
    endingRef.current = false;

    setVoiceError("");
    setMicError("");
    setVoiceLoading(true);
    setVoiceStatus("REQUESTING MICROPHONE...");

    let microphone: MediaStream | null = null;

    try {
      microphone = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      micStream.current = microphone;

      setVoiceStatus("PREPARING INTERVIEW...");

      const tokenResponse = await fetch("/api/interview/token", {
        method: "POST",
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(
          tokenData.error || "Could not prepare the interview."
        );
      }

      if (!tokenData.authToken || !tokenData.interactionId) {
        throw new Error("The session credentials were incomplete.");
      }

      const clientAi = new GoogleGenAI({
        apiKey: tokenData.authToken,
        apiVersion: "v1beta",
      });

      const audioElement = document.createElement("audio");
      audioElement.autoplay = true;
      audioElement.muted = true;
      audioElementRef.current = audioElement;

      const transport = new InteractionWebRTCTransport({
        mediaStream: microphone,
        audioElement,
      });

      transportRef.current = transport;

      setVoiceStatus("CONNECTING...");

      const session = (await clientAi.interactions.connect(
        tokenData.interactionId,
        {
          transport,
          api_version: "v1beta",
        },
        {
          timeout_ms: 30000,
        }
      )) as LiveSession;

      sessionRef.current = session;

      if (avatarRef.current) {
        await avatarRef.current.ready;
      }

      setVoiceStatus("CONNECTING AUDIO...");

      const peerConnection = (
        transport as unknown as {
          peerConnection?: RTCPeerConnection;
        }
      ).peerConnection;

      let audioTrack: MediaStreamTrack | undefined;

      for (let attempt = 0; attempt < 50; attempt++) {
        audioTrack = peerConnection
          ?.getReceivers()
          .find((receiver) => receiver.track?.kind === "audio")?.track;

        if (audioTrack) break;

        await wait(200);
      }

      if (!audioTrack) {
        throw new Error("The interview audio connection was not found.");
      }

      remoteAudioTrack.current = audioTrack;

      const avatarAudioStream = new MediaStream([audioTrack]);

      if (!avatarRef.current) {
        throw new Error("The interviewer avatar has not initialized.");
      }

      await avatarRef.current.attachStream(avatarAudioStream);

      void receiveLiveEvents(session);

      setAudioEnabled(true);
      setRecording(true);
      setVoiceLoading(false);
      setSpeaking(false);
      setVoiceStatus("CONNECTED");

      setProcessing(true);

      await session.send(
        `Begin the mock interview now. The candidate's name is ${name}. Greet ${name} naturally by name, introduce yourself briefly as the interviewer, and ask the first introductory interview question: "Tell me about yourself and walk me through your background." Use the candidate's name naturally, but do not repeat it excessively. Speak professionally and conversationally, then stop and wait for the candidate's response.`
      );
    } catch (error) {
      console.error("Interview startup error:", error);

      microphone?.getTracks().forEach((track) => track.stop());

      micStream.current = null;
      sessionRef.current = null;
      transportRef.current = null;

      try {
        avatarRef.current?.detachStream();
      } catch {
        // Ignore avatar cleanup errors during connection failure.
      }

      setAudioEnabled(false);
      setRecording(false);
      setVoiceLoading(false);
      setProcessing(false);
      setVoiceStatus("UNAVAILABLE");

      setVoiceError(
        error instanceof Error
          ? error.message
          : "Could not start the interviewer."
      );
    }
  }, [audioEnabled, voiceLoading, ended, ending, receiveLiveEvents, candidateName]);

  /* -------------------------------------------------------
     REPEAT QUESTION
  ------------------------------------------------------- */

  const repeatQuestion = useCallback(async () => {
    if (!sessionRef.current || muted || ended || ending) return;

    try {
      setVoiceError("");
      setProcessing(true);

      await sessionRef.current.send(
        "Please repeat your most recent interview question clearly and briefly. Do not move to a new question."
      );
    } catch (error) {
      setVoiceError(
        error instanceof Error
          ? error.message
          : "Could not repeat the question."
      );

      setProcessing(false);
    }
  }, [muted, ended, ending]);

  /* -------------------------------------------------------
     HINT REQUEST
  ------------------------------------------------------- */

  const requestHint = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const questionText = hintQuestion.trim();

    if (!questionText || hintLoading || ended || ending) return;

    const latestInterviewQuestion = [...historyRef.current]
      .reverse()
      .find((item) => item.role === "interviewer")?.text;

    setHint("");
    setHintError("");
    setHintLoading(true);

    try {
      const response = await fetch("/api/interview/hint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: questionText,
          interviewQuestion: latestInterviewQuestion || "",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not generate guidance.");
      }

      setHint(result.hint || "No guidance was returned.");
    } catch (error) {
      setHintError(
        error instanceof Error
          ? error.message
          : "Could not get guidance. Please try again."
      );
    } finally {
      setHintLoading(false);
    }
  };

  /* -------------------------------------------------------
     MICROPHONE CONTROL
  ------------------------------------------------------- */

  const toggleMicrophone = () => {
    const session = sessionRef.current;

    if (!session) {
      setMicError("Start the interviewer before enabling your microphone.");
      return;
    }

    const nextEnabled = !recording;

    try {
      session.transport?.setAudioEnabled(nextEnabled);

      setRecording(nextEnabled);
      setMicError("");

      setVoiceStatus(
        nextEnabled ? "LISTENING FOR YOUR RESPONSE" : "MICROPHONE PAUSED"
      );
    } catch (error) {
      console.error("Microphone toggle error:", error);
      setMicError("Could not change microphone state.");
    }
  };

  /* -------------------------------------------------------
     CAMERA
  ------------------------------------------------------- */

  const toggleCamera = async () => {
    if (cameraEnabled) {
      cameraStream.current?.getTracks().forEach((track) => track.stop());
      cameraStream.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      setCameraEnabled(false);
      return;
    }

    try {
      setCameraError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      cameraStream.current = stream;
      setCameraEnabled(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Camera error:", error);

      setCameraError(
        "Camera access was unavailable. Check your browser permissions."
      );
    }
  };

  /* -------------------------------------------------------
     INTERVIEWER AUDIO MUTE
  ------------------------------------------------------- */

  useEffect(() => {
    if (remoteAudioTrack.current) {
      remoteAudioTrack.current.enabled = !muted;
    }

    if (muted) {
      setSpeaking(false);
      setVoiceStatus("INTERVIEWER MUTED");
    } else if (audioEnabled && !ended) {
      setVoiceStatus("CONNECTED");
    }
  }, [muted, audioEnabled, ended]);

  /* -------------------------------------------------------
     END INTERVIEW AND EVALUATE
  ------------------------------------------------------- */

  const endInterview = useCallback(async () => {
    // Prevent multiple clicks from starting multiple evaluations.
    if (endingRef.current || ended) return;

    endingRef.current = true;

    setEnding(true);
    setEvaluationLoading(true);
    setEvaluationError("");
    setFinalEvaluation(null);

    setProcessing(false);
    setSpeaking(false);
    setVoiceStatus("ENDING INTERVIEW...");

    const session = sessionRef.current;

    // Capture the transcript before shutting down the connection.
    const completeHistory = [...historyRef.current];

    // Stop local media immediately.
    micStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current?.getTracks().forEach((track) => track.stop());

    micStream.current = null;
    cameraStream.current = null;

    remoteAudioTrack.current?.stop();
    remoteAudioTrack.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setRecording(false);
    setCameraEnabled(false);
    setAudioEnabled(false);

    // Display the completed screen without waiting for the connection.
    setEnded(true);

    // Complete the session with a strict time limit.
    if (session) {
      try {
        await Promise.race([
          session.complete(),
          wait(1500),
        ]);
      } catch (error) {
        console.warn("Session completion warning:", error);
      }
    }

    // Detach the avatar and clear connection references.
    try {
      avatarRef.current?.detachStream();
    } catch (error) {
      console.warn("Avatar cleanup warning:", error);
    }

    sessionRef.current = null;
    transportRef.current = null;

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.srcObject = null;
      audioElementRef.current = null;
    }

    setVoiceStatus("GENERATING YOUR SCORECARD...");

    // Generate the evaluation independently of session completion.
    try {
      if (completeHistory.length === 0) {
        throw new Error(
          "No interview transcript was captured. The interview cannot be evaluated."
        );
      }

      const response = await fetch("/api/interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: completeHistory,
          elapsedSeconds: elapsed,
          questionCount: currentQuestion + 1,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not generate your final evaluation."
        );
      }

      setFinalEvaluation(result as FinalEvaluation);
    } catch (error) {
      console.error("Final evaluation error:", error);

      setEvaluationError(
        error instanceof Error
          ? error.message
          : "Your scorecard could not be generated."
      );
    } finally {
      setEvaluationLoading(false);
      setEnding(false);
    }
  }, [ended, elapsed, currentQuestion]);

  /* -------------------------------------------------------
     CLEANUP
  ------------------------------------------------------- */

  useEffect(() => {
    return () => {
      micStream.current?.getTracks().forEach((track) => track.stop());
      cameraStream.current?.getTracks().forEach((track) => track.stop());

      remoteAudioTrack.current?.stop();

      try {
        avatarRef.current?.detachStream();
      } catch {
        // Ignore cleanup errors when leaving the page.
      }

      if (audioElementRef.current) {
        audioElementRef.current.srcObject = null;
        audioElementRef.current.pause();
      }
    };
  }, []);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main className="min-h-screen overflow-hidden bg-[#050608] text-white">
      <header className="sticky top-0 z-30 border-b border-[#222A34] bg-[#050608]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <a href="/" className="text-lg font-bold tracking-[-0.06em]">
            INTERVIEW<span className="text-[#00FF88]">.AI</span>
          </a>

          <div className="hidden items-center gap-5 text-xs text-[#A1A7B3] sm:flex">
            <span className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  ended
                    ? "bg-gray-500"
                    : audioEnabled
                      ? "bg-[#00FF88]"
                      : "bg-[#707783]"
                }`}
              />
              {ended
                ? "SESSION ENDED"
                : audioEnabled
                  ? "LIVE SESSION"
                  : "SESSION READY"}
            </span>

            <span className="flex items-center gap-2 tabular-nums">
              <Clock3 size={14} />
              {formatTime(elapsed)}
            </span>
          </div>

          <button
            type="button"
            onClick={endInterview}
            disabled={ended || ending}
            className="rounded-lg border border-[#FF5555]/30 px-4 py-2 text-xs font-semibold text-[#FF7777] hover:bg-[#FF5555]/10 disabled:opacity-40"
          >
            {ending ? "Generating review..." : "End Interview"}
          </button>
        </div>
      </header>

      <div className="border-b border-[#222A34] bg-[#080D14]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-7 lg:px-10">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#707783]">
              MOCK INTERVIEW
            </p>
            <p className="mt-1 text-sm font-semibold">
              Adaptive Interview Session
            </p>
          </div>

          <span className="text-sm font-bold tabular-nums text-[#00FF88]">
            {String(currentQuestion + 1).padStart(2, "0")}
            <span className="mx-1 text-[#707783]">/</span>
            {String(questions.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-4 py-6 sm:px-7 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-7 lg:px-10 lg:py-8">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-[#222A34] bg-[#080D14]">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <span className="flex items-center gap-2 text-[10px] font-semibold tracking-widest text-[#A1A7B3]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    audioEnabled
                      ? "animate-pulse bg-[#00FF88]"
                      : "bg-[#707783]"
                  }`}
                />
                {audioEnabled
                  ? "INTERVIEWER ONLINE"
                  : "INTERVIEWER READY"}
              </span>

              <span className="flex items-center gap-2 text-[10px] text-[#707783]">
                <ShieldCheck size={14} className="text-[#00FF88]" />
                PRIVATE SESSION
              </span>
            </div>

            <AvatarStage
              avatarRef={avatarRef}
              speaking={speaking}
              audioEnabled={audioEnabled}
              voiceStatus={voiceStatus}
              candidateName={candidateName}
              onCandidateNameChange={setCandidateName}
              onStart={startInterview}
            />

            <div className="border-t border-[#222A34] bg-[#0D1118] px-5 py-4">
              <p className="text-sm font-semibold">AI Interviewer</p>
              <p className="mt-1 text-xs text-[#707783]">
                {speaking
                  ? "Speaking to you..."
                  : voiceLoading
                    ? "Connecting..."
                    : recording
                      ? "Listening to your response..."
                      : processing
                        ? "Preparing the next response..."
                        : audioEnabled
                          ? "Ready for your response"
                          : "Start the interviewer to begin"}
              </p>
            </div>
          </div>

          {voiceError && (
            <div className="mt-4 rounded-xl border border-[#FF5555]/20 bg-[#FF5555]/5 p-4 text-xs leading-6 text-[#FF9999]">
              {voiceError}

              {!audioEnabled && !ended && (
                <button
                  onClick={startInterview}
                  disabled={voiceLoading}
                  className="mt-2 flex items-center gap-2 font-semibold text-[#00FF88] disabled:opacity-50"
                >
                  <RotateCcw size={13} />
                  Try connecting again
                </button>
              )}
            </div>
          )}

          {liveCaption && captionsEnabled && (
            <div className="mt-5 rounded-xl border border-[#222A34] bg-[#0D1118] p-4">
              <p className="mb-2 text-[10px] font-bold tracking-widest text-[#00FF88]">
                LIVE CONVERSATION
              </p>
              <p className="text-sm leading-6 text-[#A1A7B3]">
                {liveCaption}
              </p>
            </div>
          )}

          {micError && (
            <p className="mt-4 text-xs leading-5 text-[#FF7777]">
              {micError}
            </p>
          )}
        </div>

        <aside className="flex flex-col gap-5">
          {/* HINT BOX */}

          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles size={17} className="text-[#00FF88]" />
              Interview Hint
            </div>

            <p className="mt-2 text-xs leading-5 text-[#707783]">
              Need help answering a question? Ask for guidance here while your
              interview continues.
            </p>

            <form onSubmit={requestHint} className="mt-4">
              <textarea
                value={hintQuestion}
                onChange={(event) => setHintQuestion(event.target.value)}
                disabled={hintLoading || ended || ending}
                rows={3}
                maxLength={1500}
                placeholder="Ask for help with an interview question..."
                className="w-full resize-y rounded-xl border border-[#222A34] bg-[#080D14] p-3.5 text-sm leading-6 text-white outline-none placeholder:text-[#555E6B] focus:border-[#00FF88]/50 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={
                  !hintQuestion.trim() ||
                  hintLoading ||
                  ended ||
                  ending
                }
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00FF88] py-3 text-xs font-bold text-[#050608] hover:bg-[#00e67a] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {hintLoading ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Getting guidance...
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    Get Hint
                  </>
                )}
              </button>
            </form>

            {hintError && (
              <p className="mt-3 rounded-lg border border-[#FF5555]/20 bg-[#FF5555]/5 p-3 text-xs leading-5 text-[#FF9999]">
                {hintError}
              </p>
            )}

            {hint && (
              <div className="mt-4 rounded-xl border border-[#00FF88]/20 bg-[#080D14] p-4">
                <p className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-widest text-[#00FF88]">
                  <Check size={13} />
                  YOUR GUIDANCE
                </p>

                <div className="whitespace-pre-wrap text-xs leading-6 text-[#C1C7D0]">
                  {hint}
                </div>
              </div>
            )}
          </div>

          {/* CAMERA */}

          <div className="overflow-hidden rounded-2xl border border-[#222A34] bg-[#0D1118]">
            <div className="flex items-center justify-between border-b border-[#222A34] px-4 py-3">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <Camera size={15} className="text-[#00FF88]" />
                Your camera
              </span>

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
                  <CameraOff size={25} />
                  <span className="text-xs">Camera is turned off</span>
                </div>
              )}
            </div>

            <div className="p-3">
              <button
                onClick={toggleCamera}
                disabled={ended || ending}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#222A34] py-2.5 text-xs font-semibold text-[#A1A7B3] hover:border-[#00FF88]/40 disabled:opacity-40"
              >
                {cameraEnabled ? (
                  <CameraOff size={14} />
                ) : (
                  <Camera size={14} />
                )}
                {cameraEnabled ? "Turn camera off" : "Enable camera"}
              </button>

              {cameraError && (
                <p className="mt-2 text-xs text-[#FF7777]">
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
                onClick={toggleMicrophone}
                disabled={!audioEnabled || ended || ending}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 disabled:opacity-40 ${
                  recording
                    ? "border-[#FF5555]/30"
                    : "border-[#222A34]"
                }`}
              >
                <span className="flex items-center gap-3 text-xs font-semibold">
                  {recording ? (
                    <Mic size={17} className="text-[#00FF88]" />
                  ) : (
                    <MicOff size={17} />
                  )}
                  Microphone
                </span>

                <span className="text-[10px] text-[#707783]">
                  {recording ? "ON" : "PAUSED"}
                </span>
              </button>

              <button
                onClick={() => setMuted((value) => !value)}
                disabled={!audioEnabled || ended || ending}
                className="flex w-full items-center justify-between rounded-xl border border-[#222A34] p-3.5 disabled:opacity-40"
              >
                <span className="flex items-center gap-3 text-xs font-semibold">
                  {muted ? (
                    <VolumeX size={17} />
                  ) : (
                    <Volume2 size={17} />
                  )}
                  Interviewer audio
                </span>

                <span className="text-[10px] text-[#707783]">
                  {muted ? "MUTED" : "ON"}
                </span>
              </button>

              <button
                onClick={() => setCaptionsEnabled((value) => !value)}
                className="flex w-full items-center justify-between rounded-xl border border-[#222A34] p-3.5"
              >
                <span className="text-xs font-semibold">
                  Live conversation text
                </span>

                <span className="text-[10px] text-[#707783]">
                  {captionsEnabled ? "ON" : "OFF"}
                </span>
              </button>

              <button
                onClick={repeatQuestion}
                disabled={!audioEnabled || muted || ended || ending}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#222A34] p-3.5 text-xs font-semibold text-[#A1A7B3] hover:border-[#00FF88]/30 disabled:opacity-40"
              >
                <RotateCcw size={14} />
                Repeat last question
              </button>
            </div>
          </div>

          {/* SESSION OVERVIEW */}

          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Activity size={16} className="text-[#00FF88]" />
              Session overview
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between text-xs">
                <span className="text-[#707783]">Questions asked</span>
                <span className="font-semibold">{currentQuestion + 1}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-[#707783]">Responses received</span>
                <span className="font-semibold">{submittedCount}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-[#707783]">Time elapsed</span>
                <span className="font-semibold">{formatTime(elapsed)}</span>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* COMPLETION AND SCORECARD */}

      {ended && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-5 backdrop-blur-md">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-[#222A34] bg-[#0D1118] p-7 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#00FF88]/20 bg-[#00FF88]/10">
              <Check size={25} className="text-[#00FF88]" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              Interview completed
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#A1A7B3]">
              Your interview session has ended.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#222A34] bg-[#080D14] p-4">
                <p className="text-xs text-[#707783]">Time spent</p>
                <p className="mt-2 text-xl font-bold">
                  {formatTime(elapsed)}
                </p>
              </div>

              <div className="rounded-xl border border-[#222A34] bg-[#080D14] p-4">
                <p className="text-xs text-[#707783]">Responses</p>
                <p className="mt-2 text-xl font-bold">{submittedCount}</p>
              </div>
            </div>

            {evaluationLoading && (
              <div className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-[#222A34] bg-[#080D14] p-5 text-xs text-[#A1A7B3]">
                <LoaderCircle
                  size={17}
                  className="animate-spin text-[#00FF88]"
                />
                Preparing your interview scorecard...
              </div>
            )}

            {finalEvaluation && (
              <div className="mt-5 rounded-xl border border-[#00FF88]/20 bg-[#00FF88]/5 p-5 text-left">
                {typeof finalEvaluation.score === "number" && (
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#00FF88]">
                      Overall score
                    </p>

                    <p className="text-2xl font-bold text-[#00FF88]">
                      {finalEvaluation.score}/10
                    </p>
                  </div>
                )}

                {(finalEvaluation.overallFeedback ||
                  finalEvaluation.feedback) && (
                  <p className="mt-3 text-sm leading-6 text-[#A1A7B3]">
                    {finalEvaluation.overallFeedback ||
                      finalEvaluation.feedback}
                  </p>
                )}

                {!!finalEvaluation.strengths?.length && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#00FF88]">
                      Strengths
                    </p>

                    {finalEvaluation.strengths.map((item, index) => (
                      <p
                        key={index}
                        className="mt-2 text-xs leading-5 text-[#A1A7B3]"
                      >
                        + {item}
                      </p>
                    ))}
                  </div>
                )}

                {!!finalEvaluation.improvements?.length && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#F4B942]">
                      Areas to improve
                    </p>

                    {finalEvaluation.improvements.map((item, index) => (
                      <p
                        key={index}
                        className="mt-2 text-xs leading-5 text-[#A1A7B3]"
                      >
                        • {item}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {evaluationError && (
              <div className="mt-5 rounded-xl border border-[#FF5555]/20 bg-[#FF5555]/5 p-4 text-left text-xs leading-5 text-[#FF9999]">
                Final evaluation could not be generated: {evaluationError}
              </div>
            )}

            <a
              href="/"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00FF88] py-3.5 text-sm font-bold text-[#050608]"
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
