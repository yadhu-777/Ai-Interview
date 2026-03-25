import { useContext, useRef, useState } from "react";
import Mycontext from "../Context";
import Form2 from "./From2";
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
      setShowTooltip(false); 

  clearTimeout(tooltipTimerRef.current);
   
    setShowStart(true); 
    if (isSpeaking) return;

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

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";
      let isFinal = false;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }

      setText(transcript);

 
      if (isFinal) {
        resetSilenceTimer(transcript);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;

    resetSilenceTimer("");
  };

  const resetSilenceTimer = (finalText) => {
    setConvo((prev) => {
      const updated = [...prev];
      updated[updated.length - 1].user = finalText;
      return updated;
    });
    clearTimeout(silenceTimerRef.current);

    silenceTimerRef.current = setTimeout(() => {
      console.log("User silent → auto stop");
      autoStop(finalText);
    }, 4000);
  };

  // 🛑 Auto stop
  const autoStop = (finalText) => {
    recognitionRef.current?.stop();
    setListening(false);

    clearTimeout(silenceTimerRef.current);
 setShowTooltip(true);
   clearTimeout(tooltipTimerRef.current);
  tooltipTimerRef.current = setTimeout(() => {
    setShowTooltip(false);
  }, 3000);
    if (finalText.trim()) {
      sendAnswer(finalText);
    } else {
      console.log("No answer given");
    }
  };

  // 📤 Send to backend + play audio
  const sendAnswer = async (answer) => {
    try {
      console.log("Sending:", answer);

      // stop mic while AI speaks
      recognitionRef.current?.stop();
      setListening(false);

      const res = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ answer,domainText }),
      });
      const data = await res.json();
      if (!data.audio) {
  console.warn("No audio received:", data);
  return; 
}
      setConvo((prev) =>
        prev
          ? [
              ...prev,
              {
                ai: data.reply,
              },
            ]
          : [
              {
                ai: data.reply,
              },
            ],
      );

      const audioBytes = Uint8Array.from(atob(data.audio), (c) =>
        c.charCodeAt(0),
      );
      const blob = new Blob([audioBytes], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);

      const audio = new Audio(url);

      audio.onplay = () => setIsSpeaking(true);

      await audio.play();
      audio.onended = () => {
        setIsSpeaking(false);
        setTimeout(() => {
          startListening();
        }, 2000);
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
