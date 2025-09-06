// lib/voice.sdk.ts
type Role = "user" | "assistant" | "system";

type TranscriptMessage = {
  type: "transcript";
  transcriptType: "final" | "partial";
  role: Role;
  transcript: string;
};

type Events =
  | "call-start"
  | "call-end"
  | "message"
  | "speech-start"
  | "speech-end"
  | "error";

type Listener = (payload?: any) => void;

type StartOptions =
  | {
      mode: "generate";
      variables?: { username?: string; userid?: string };
      script?: string[];
    }
  | {
      mode: "interview";
      variables?: { questions?: string[] };
    };

// ✅ Custom type for browsers that support SpeechRecognition
interface CustomSpeechRecognition extends EventTarget {
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  continuous: boolean;
  interimResults: boolean;
}

class VoiceSDK {
  private listeners: Map<Events, Set<Listener>> = new Map();
  private recognition?: CustomSpeechRecognition;
  private speaking = false;
  private active = false;

  private script: string[] = [];
  private index = 0;
  private answers: string[] = [];

  constructor() {
    if (typeof window !== "undefined") {
      const SR =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SR) {
        this.recognition = new SR() as CustomSpeechRecognition;
        this.recognition.continuous = false;
        this.recognition.interimResults = false;

        // ✅ Speech recognition result
        this.recognition.onresult = (e: any) => {
          const text = e.results[0][0].transcript;
          this.emit("message", <TranscriptMessage>{
            type: "transcript",
            transcriptType: "final",
            role: "user",
            transcript: text,
          });
          this.answers.push(text);
          this.askNext();
        };

        // ✅ Error handling
        this.recognition.onerror = (e: any) =>
          this.emit("error", new Error(e?.error || "speech recognition error"));
      }
    }
  }

  on(event: Events, cb: Listener) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(cb);
  }
  off(event: Events, cb: Listener) {
    this.listeners.get(event)?.delete(cb);
  }
  private emit(event: Events, payload?: any) {
    this.listeners.get(event)?.forEach((cb) => cb(payload));
  }

  private speak(text: string) {
    if (typeof window === "undefined") return;
    const synth = window.speechSynthesis;
    if (!synth) return;

    const u = new SpeechSynthesisUtterance(text);
    u.onstart = () => {
      this.speaking = true;
      this.emit("speech-start");
    };
    u.onend = () => {
      this.speaking = false;
      this.emit("speech-end");
      this.recognition?.start();
    };
    synth.speak(u);
  }

  private askNext() {
    if (!this.active) return;

    if (this.index >= this.script.length) {
      this.active = false;
      this.emit("call-end", {
        answers: this.answers.slice(),
        script: this.script.slice(),
      });
      return;
    }

    const q = this.script[this.index++];
    this.emit("message", <TranscriptMessage>{
      type: "transcript",
      transcriptType: "final",
      role: "assistant",
      transcript: q,
    });
    this.speak(q);
  }

  async start(opts: StartOptions) {
    try {
      if (!("speechSynthesis" in window)) {
        throw new Error("speechSynthesis not supported in this browser");
      }
      if (!this.recognition) {
        throw new Error("SpeechRecognition not supported in this browser");
      }

      this.active = true;
      this.index = 0;
      this.answers = [];

      if (opts.mode === "interview") {
        const qs = opts.variables?.questions || [];
        this.script = qs;
      } else {
        this.script =
          opts.script && opts.script.length
            ? opts.script
            : [
                `Hey${opts.variables?.username ? ` ${opts.variables.username}` : ""}! I’ll collect a few details to generate your interview.`,
                "What role are you targeting?",
                "How many years of relevant experience do you have?",
                "What are your top 3 skills or technologies?",
                "What kind of company or team are you aiming for?",
                "Anything else you want the interview to reflect?",
                "Thanks! I’ll generate your interview now.",
              ];
      }

      this.emit("call-start");
      this.askNext();
    } catch (e: any) {
      this.emit("error", e instanceof Error ? e : new Error(String(e)));
    }
  }

  stop() {
    try {
      this.active = false;
      this.recognition?.abort();
      window.speechSynthesis?.cancel();
      this.emit("call-end", {
        answers: this.answers.slice(),
        script: this.script.slice(),
      });
    } catch (e: any) {
      this.emit("error", e instanceof Error ? e : new Error(String(e)));
    }
  }
}

export const voice = new VoiceSDK();
