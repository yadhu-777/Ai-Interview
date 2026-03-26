import { useContext, useRef, useState } from "react";
import Mycontext from "../Context";
import Form2 from "./From2";
  import { ToastContainer, toast } from 'react-toastify';
export default function Interview() {
  const [text, setText] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);
  const [listening, setListening] = useState(false);

const tooltipTimerRef = useRef(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
    const [showStart, setShowStart] = useState(false);
  const [convo, setConvo] = useState([
    {
      user: "",
      ai: "",
    },
  ]);
      const{showDomain,setShowDomain,domainText,setDomainText } = useContext(Mycontext);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

   const startListening = () => {
    if (!domainText) {
      toast("Domain Not Selected", {
        position: "top-center",
        autoClose: 3000,
        theme: "dark",
      });
      return;
    }

    if (isSpeaking) return;

    setShowStart(true);

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;

        // 🔥 SEND IMMEDIATELY WHEN FINAL
        if (event.results[i].isFinal) {
          sendAnswer(transcript);
        }
      }

      setText(transcript);
    };

    recognition.onend = () => setListening(false);

    recognition.start();
    recognitionRef.current = recognition;
  };

  const sendAnswer = async (answer) => {
    try {
      recognitionRef.current?.stop();
      setListening(false);

      setConvo((prev) => [...prev, { user: answer }]);

      const res = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ answer, domainText }),
      });

      const data = await res.json();

      if (!data.audio) return;

      setConvo((prev) => [...prev, { ai: data.reply }]);

      // 🎧 Play audio
      const audioBytes = Uint8Array.from(atob(data.audio), (c) =>
        c.charCodeAt(0)
      );

      const blob = new Blob([audioBytes], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);

      const audio = new Audio(url);

      audio.onplay = () => setIsSpeaking(true);

      await audio.play();

      audio.onended = () => {
        setIsSpeaking(false);
        startListening(); // ⚡ instant restart
      };
    } catch (err) {
      console.error(err);
    }
  };

  function ShowDomain(){
  setShowDomain(prev=>!prev);
  }

  function handleEnd(){
      window.location.reload();
  }
  return (
    <div className="interview">
      <div className="innerInterview">
        
        <div className="innerInterview1">
         {showDomain &&<Form2/>}
         {!showStart && <div className="btnstart">
             <button className="btn btn-danger" onClick={startListening} disabled={listening || isSpeaking}>
            {"start 🎙️"}
          </button>
            <button className="btn btn-danger" onClick={ShowDomain} disabled={listening || isSpeaking}>
            Domain
          </button>
          </div>}
          {showStart && <div className="btnstart">
            <button className="btn btn-danger" onClick={handleEnd} >
            {"End 🎙️"}
          </button>
           
        </div>}
          <h2> AI Mock Interview</h2>
<div className="tooltip-container">
  <button
    className="btn btn-primary"
    onClick={startListening}
    disabled={listening || isSpeaking}
  >
    {listening ? "Listening..." : "Continue"}
  </button>

  {showTooltip && (
    <span className="tooltip-text show">
      Tap continue to talk again (listening stopped after 4s)
    </span>
  )}
</div>  

          <div className="text">
            {text || "Your speech will appear here..."}
          </div>

          <div className="avatar-container">
            {isSpeaking && <div className="pulse-ring2"></div>}
            {isSpeaking && <div className="pulse-ring2 delay-1"></div>}
            <img
              src="/av1.png"
              alt="AI Avatar"
              className={isSpeaking ? "avatar talking" : "avatar"}
            />
            {isSpeaking && <div className="wave"></div>}
          </div>
           
        </div>
        <div className="innerInterview2">
          <div className="chat-box">
            {convo.map((c, i) => (
              <div key={i} className="chat-row">
               
                {c.ai && (
                  <div className="chat ai">
                    <p>{c.ai}</p>
                  </div>
                )}

              
                {c.user && (
                  <div className="chat user">
                    <p>{c.user}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
