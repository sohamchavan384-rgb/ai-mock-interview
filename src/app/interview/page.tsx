
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { GoogleGenAI, InteractionWebRTCTransport } from "@google/genai";

import {
  AVATARS,
  type TalkingAvatar,
} from "@interviewflowai/talking-avatar";

import { TalkingAvatarView } from "@interviewflowai/talking-avatar/react";

import {
  Activity,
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

type TranscriptEntry = {
  id: string;
  role: "interviewer" | "candidate";
  text: string;
  active: boolean;
};

type ActiveTranscript = {
  id: string;
  role: "interviewer" | "candidate";
  committedText: string;
  interimText: string;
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

const initialQuestions: InterviewQuestion[] = [];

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
  const router = useRouter();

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
  const [submittedCount, setSubmittedCount] = useState(0);

  // Finalized transcript entries plus the currently updating utterances.
  const [transcriptEntries, setTranscriptEntries] = useState<
    TranscriptEntry[]
  >([]);

  const [hintQuestion, setHintQuestion] = useState("");
  const [hint, setHint] = useState("");
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState("");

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

  // Active utterances are keyed by Gemini's transcript_id.
  const activeTranscriptsRef = useRef<Map<string, ActiveTranscript>>(
    new Map()
  );

  // Used to wait for the receiver to finish during interview shutdown.
  const receiveTaskRef = useRef<Promise<void> | null>(null);

  const addHistory = useCallback((item: HistoryItem) => {
    historyRef.current = [...historyRef.current, item];
  }, []);

  /* -------------------------------------------------------
     COMMIT ONE TRANSCRIPT
  ------------------------------------------------------- */

  const commitTranscript = useCallback(
    (active: ActiveTranscript) => {
      const text = `${active.committedText}${active.interimText}`.trim();

      if (!text) return;

      // Add the utterance to the evaluation history exactly once.
      addHistory({
        role: active.role,
        text,
      });

      // Mark the visible transcript entry as finalized.
      setTranscriptEntries((previous) =>
        previous.map((entry) =>
          entry.id === active.id
            ? {
                ...entry,
                text,
                active: false,
              }
            : entry
        )
      );

      if (active.role === "candidate") {
        setSubmittedCount((count) => count + 1);
      } else {
        // Keep the existing question counter behavior.
        setQuestions((previous) => {
          const next = [
            ...previous,
            {
              category: "Adaptive Interview",
              difficulty: "Adaptive",
              question: text,
              guidance:
                "Respond naturally. Use specific examples where relevant.",
            },
          ];

          setCurrentQuestion(next.length - 1);
          return next;
        });
      }
    },
    [addHistory]
  );

  /* -------------------------------------------------------
     FINALIZE ANY REMAINING TRANSCRIPTS
  ------------------------------------------------------- */

  const finalizeActiveTranscripts = useCallback(() => {
    const activeItems = Array.from(activeTranscriptsRef.current.values());

    activeTranscriptsRef.current.clear();

    for (const active of activeItems) {
      commitTranscript(active);
    }
  }, [commitTranscript]);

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

      /*
       * Gemini Interactions API transcript events use the same
       * output.transcript.* event family for both speakers.
       *
       * The "source" field on transcript.start identifies:
       *   user  = candidate
       *   model = interviewer
       *
       * transcript_id identifies the utterance.
       */

      if (type.includes("output.transcript.start")) {
        const transcriptId =
          typeof event.transcript_id === "string"
            ? event.transcript_id
            : "";

        const source =
          typeof event.source === "string" ? event.source : "";

        if (!transcriptId) {
          console.warn("Transcript start event did not include transcript_id.");
          return;
        }

        const role: HistoryItem["role"] =
          source === "user"
            ? "candidate"
            : source === "model"
              ? "interviewer"
              : "interviewer";

        const active: ActiveTranscript = {
          id: transcriptId,
          role,
          committedText: "",
          interimText: "",
        };

        activeTranscriptsRef.current.set(transcriptId, active);

        setTranscriptEntries((previous) => [
          ...previous,
          {
            id: transcriptId,
            role,
            text: "",
            active: true,
          },
        ]);

        if (role === "interviewer") {
          setSpeaking(true);
          setProcessing(false);
          setVoiceStatus("INTERVIEWER SPEAKING");
        } else {
          setVoiceStatus("TRANSCRIBING YOUR RESPONSE");
        }

        return;
      }

      if (type.includes("output.transcript.delta")) {
        const transcriptId =
          typeof event.transcript_id === "string"
            ? event.transcript_id
            : "";

        if (!transcriptId) return;

        const active = activeTranscriptsRef.current.get(transcriptId);

        if (!active) return;

        const deltaText =
          typeof event.text === "string" ? event.text : "";

        const transcriptionType =
          typeof event.transcription_type === "string"
            ? event.transcription_type.toLowerCase()
            : "";

        /*
         * Interim text represents the current unfinished tail.
         * Replace it rather than appending it, so repeated interim
         * updates do not duplicate words.
         *
         * Final deltas are incremental and are appended to the
         * committed portion of the utterance.
         */
        if (
          transcriptionType.includes("interim") ||
          transcriptionType.includes("partial")
        ) {
          active.interimText = deltaText;
        } else if (deltaText) {
          active.committedText += deltaText;
          active.interimText = "";
        }

        const visibleText =
          active.committedText + active.interimText;

        setTranscriptEntries((previous) =>
          previous.map((entry) =>
            entry.id === transcriptId
              ? {
                  ...entry,
                  text: visibleText,
                  active: true,
                }
              : entry
          )
        );

        if (active.role === "interviewer") {
          setSpeaking(true);
          setProcessing(false);
          setVoiceStatus("INTERVIEWER SPEAKING");
        } else {
          setVoiceStatus("TRANSCRIBING YOUR RESPONSE");
        }

        return;
      }

      if (type.includes("output.transcript.stop")) {
        const transcriptId =
          typeof event.transcript_id === "string"
            ? event.transcript_id
            : "";

        if (!transcriptId) return;

        const active = activeTranscriptsRef.current.get(transcriptId);

        // Ignore duplicate stop events.
        if (!active) return;

        activeTranscriptsRef.current.delete(transcriptId);

        commitTranscript(active);

        if (active.role === "interviewer") {
          setSpeaking(false);
          setVoiceStatus("LISTENING FOR YOUR RESPONSE");
        } else {
          setVoiceStatus("CONNECTED");
        }

        return;
      }

      if (type.includes("output.interrupted")) {
        setSpeaking(false);
        setVoiceStatus("LISTENING FOR YOUR RESPONSE");

        /*
         * Do not discard the current model transcript here.
         * A corresponding transcript.stop event may still arrive.
         * Any unfinished utterance is handled during finalization.
         */
        return;
      }

      if (type.includes("interaction.requires_reconnection")) {
        setVoiceStatus("RECONNECTING...");
        setVoiceError(
          "The connection needs to be restored. Please restart the interviewer."
        );
        return;
      }

      if (type.includes("error")) {
        const message =
          typeof event.message === "string"
            ? event.message
            : "The interviewer reported an error.";

        setVoiceError(message);
        setVoiceStatus("CONNECTION ERROR");
        setProcessing(false);
        return;
      }

      if (type.includes("interaction.completed")) {
        setSpeaking(false);
        setVoiceStatus("INTERVIEW COMPLETED");
      }
    },
    [commitTranscript]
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ candidateName: name }),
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

      const receiverTask = receiveLiveEvents(session);
      receiveTaskRef.current = receiverTask;
      void receiverTask;

      setAudioEnabled(true);
      setRecording(true);
      setVoiceLoading(false);
      setSpeaking(false);
      setVoiceStatus("CONNECTED");

      setProcessing(true);

      await session.send(
        `Start the interview now. Follow your opening instructions exactly. Greet ${name} by name, welcome them to Mocker AI, and ask this single combined question: "Could you briefly introduce yourself, tell me about your educational background, skills and experience, and share which job role you're applying for?" Do not ask any additional questions in this first response. Then stop speaking and wait for the candidate's answer.`
      );
    } catch (error) {
      console.error("Interview startup error:", error);

      microphone?.getTracks().forEach((track) => track.stop());

      micStream.current = null;
      sessionRef.current = null;
      transportRef.current = null;
      receiveTaskRef.current = null;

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
  }, [
    audioEnabled,
    voiceLoading,
    ended,
    ending,
    receiveLiveEvents,
    candidateName,
  ]);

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
     END INTERVIEW AND CONNECT TO ANALYSIS PAGE
  ------------------------------------------------------- */

  const endInterview = useCallback(async () => {
    if (endingRef.current || ended) return;

    endingRef.current = true;

    setEnding(true);
    setProcessing(false);
    setSpeaking(false);
    setVoiceStatus("ENDING INTERVIEW...");

    const session = sessionRef.current;

    /*
     * Important:
     * Do not snapshot history yet.
     *
     * Gemini may still have transcript.stop events waiting in
     * the receive stream. Complete the session and give the
     * receiver a short opportunity to process those events first.
     */

    if (session) {
      try {
        await Promise.race([
          session.complete(),
          wait(2500),
        ]);
      } catch (error) {
        console.warn("Session completion warning:", error);
      }

      // Allow the async event receiver to process its final events.
      try {
        await Promise.race([
          receiveTaskRef.current ?? Promise.resolve(),
          wait(1000),
        ]);
      } catch (error) {
        console.warn("Transcript receiver shutdown warning:", error);
      }
    }

    /*
     * Finalize any remaining utterances.
     * This preserves usable partial text if a stop event did
     * not arrive before the connection closed.
     */
    finalizeActiveTranscripts();

    // Capture the transcript only after finalization.
    const completeHistory = [...historyRef.current];

    // Stop local media after the final transcript has been collected.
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
    setEnded(true);

    // Clean up avatar and connection references.
    try {
      avatarRef.current?.detachStream();
    } catch (error) {
      console.warn("Avatar cleanup warning:", error);
    }

    sessionRef.current = null;
    transportRef.current = null;
    receiveTaskRef.current = null;

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.srcObject = null;
      audioElementRef.current = null;
    }

    setVoiceStatus("GENERATING YOUR SCORECARD...");

    let evaluation: FinalEvaluation | null = null;
    let evaluationError = "";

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

      evaluation = result as FinalEvaluation;
    } catch (error) {
      console.error("Final evaluation error:", error);

      evaluationError =
        error instanceof Error
          ? error.message
          : "Your scorecard could not be generated.";
    }

    // Save everything required by the separate analysis page.
    try {
      sessionStorage.setItem(
        "interviewAnalysis",
        JSON.stringify({
          evaluation,
          evaluationError,
          history: completeHistory,
          elapsedSeconds: elapsed,
          questionCount: currentQuestion + 1,
          candidateName: candidateName.trim(),
        })
      );

      router.push("/interview/analysis");
    } catch (error) {
      console.error("Could not save interview analysis:", error);

      setVoiceStatus("COULD NOT OPEN ANALYSIS");
      setEnding(false);
    }
  }, [
    ended,
    elapsed,
    currentQuestion,
    candidateName,
    router,
    finalizeActiveTranscripts,
  ]);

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
          <a href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="Mocker AI Logo"
              width={105}
              height={105}
              priority
              className="h-16 w-16 object-contain"
            />

            <span className="text-lg font-bold tracking-[-0.06em]">
              MOCKER <span className="text-[#00FF88]">AI</span>
            </span>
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
                {audioEnabled ? "INTERVIEWER ONLINE" : "INTERVIEWER READY"}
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

          {/* LIVE TRANSCRIPT PANEL */}

          {captionsEnabled && (
            <div className="mt-5 overflow-hidden rounded-xl border border-[#222A34] bg-[#0D1118]">
              <div className="flex items-center justify-between border-b border-[#222A34] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-[#00FF88]" />
                  <p className="text-[10px] font-bold tracking-widest text-[#00FF88]">
                    LIVE TRANSCRIPT
                  </p>
                </div>

                <span className="text-[10px] text-[#707783]">
                  {transcriptEntries.length} UTTERANCES
                </span>
              </div>

              <div className="max-h-[420px] space-y-4 overflow-y-auto p-4">
                {transcriptEntries.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-xs font-medium text-[#A1A7B3]">
                      Your conversation will appear here.
                    </p>
                    <p className="mt-2 text-[11px] text-[#707783]">
                      Both your responses and the AI interviewer&apos;s
                      questions will be transcribed.
                    </p>
                  </div>
                ) : (
                  transcriptEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className={`rounded-xl border p-3 ${
                        entry.role === "interviewer"
                          ? "border-[#00FF88]/15 bg-[#00FF88]/[0.035]"
                          : "border-[#3478FF]/20 bg-[#3478FF]/[0.04]"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span
                          className={`text-[10px] font-bold tracking-wider ${
                            entry.role === "interviewer"
                              ? "text-[#00FF88]"
                              : "text-[#78A9FF]"
                          }`}
                        >
                          {entry.role === "interviewer"
                            ? "MOCKER AI"
                            : candidateName.trim().toUpperCase() || "YOU"}
                        </span>

                        {entry.active && (
                          <span className="flex items-center gap-1.5 text-[9px] font-semibold tracking-wider text-[#A1A7B3]">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00FF88]" />
                            LIVE
                          </span>
                        )}

                        {!entry.active && (
                          <span className="text-[9px] text-[#707783]">
                            FINAL
                          </span>
                        )}
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-6 text-[#C1C7D0]">
                        {entry.text || (
                          <span className="italic text-[#707783]">
                            Transcribing...
                          </span>
                        )}
                        {entry.active && (
                          <span className="ml-1 inline-block h-3 w-1 animate-pulse rounded-sm bg-[#00FF88]" />
                        )}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {micError && (
            <p className="mt-4 text-xs leading-5 text-[#FF7777]">{micError}</p>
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
                disabled={!hintQuestion.trim() || hintLoading || ended || ending}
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
                <p className="mt-2 text-xs text-[#FF7777]">{cameraError}</p>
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
                  recording ? "border-[#FF5555]/30" : "border-[#222A34]"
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
                  {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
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

      {/* INTERVIEW ENDING OVERLAY */}

      {ending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-[#222A34] bg-[#0D1118] p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#00FF88]/20 bg-[#00FF88]/10">
              <LoaderCircle
                size={26}
                className="animate-spin text-[#00FF88]"
              />
            </div>

            <h2 className="mt-5 text-xl font-bold">
              Preparing your analysis
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#A1A7B3]">
              Your interview has ended. We are evaluating your responses and
              preparing your performance report.
            </p>

            <p className="mt-5 text-xs font-semibold tracking-wider text-[#00FF88]">
              PLEASE WAIT...
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
