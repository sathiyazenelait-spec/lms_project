import { T } from "./theme";

const GlobalStyle = () => (
  <style>{`
    @font-face { font-family: 'Syne'; src: local('Times New Roman'), local('TimesNewRomanPSMT'); }
    @font-face { font-family: 'Playfair Display'; src: local('Times New Roman'), local('TimesNewRomanPSMT'); }
    @font-face { font-family: 'DM Sans'; src: local('Arial'), local('ArialMT'); }

    :root {
      --bg: #06040F;
      --bg2: #0E0A1E;
      --bg3: #15102A;
      --card: #1A1435;
      --card2: #201848;
      --border: #2D2160;
      --primary: #7C3AED;
      --primaryL: #A855F7;
      --primaryD: #5B21B6;
      --accent: #06B6D4;
      --accentG: #10B981;
      --accentR: #EF4444;
      --accentY: #F59E0B;
      --text: #EDE9FE;
      --muted: #7C6FAA;
      --white: #FFFFFF;
      --header-bg: rgba(6, 4, 15, 0.9);
      --dropdown-bg: rgba(10, 10, 20, 0.98);
    }

    :root[data-theme="bright"] {
      --bg: #F4F7F4;
      --bg2: #ECF2EC;
      --bg3: #DCE6DC;
      --card: #FFFFFF;
      --card2: #F0F5F0;
      --border: #C4D4C4;
      --primary: #047857;
      --primaryL: #800020;
      --primaryD: #09090B;
      --accent: #800020;
      --accentG: #059669;
      --accentR: #800020;
      --accentY: #111827;
      --text: #09090B;
      --muted: #374151;
      --white: #FFFFFF;
      --header-bg: rgba(255, 255, 255, 0.92);
      --dropdown-bg: rgba(244, 247, 244, 0.98);
    }

    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:Arial,sans-serif;background:${T.bg};color:${T.text};min-height:100vh;overflow-x:hidden;}
    h1,h2,h3,h4,h5,h6{font-family:'Times New Roman',Times,serif;}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${T.bg2};}
    ::-webkit-scrollbar-thumb{background:${T.border};border-radius:3px;}
    ::-webkit-scrollbar-thumb:hover{background:${T.primary};}
    input,select,textarea{font-family:Arial,sans-serif;color:${T.text};}
    button,a{font-family:Arial,sans-serif;cursor:pointer;}

    :root[data-theme="bright"] input,
    :root[data-theme="bright"] select,
    :root[data-theme="bright"] textarea {
      color: #09090B !important;
    }
    :root[data-theme="bright"] input::placeholder,
    :root[data-theme="bright"] textarea::placeholder {
      color: #4B5563 !important;
    }
    :root[data-theme="bright"] [style*="color: rgb(255, 255, 255)"],
    :root[data-theme="bright"] [style*="color:#fff"],
    :root[data-theme="bright"] [style*="color: #fff"] {
      color: #09090B !important;
    }
    :root[data-theme="bright"] button[style*="linear-gradient"],
    :root[data-theme="bright"] .stats-banner,
    :root[data-theme="bright"] .stats-banner * {
      color: #FFFFFF !important;
    }
    @keyframes fadeUp{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
    @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
    @keyframes pulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(124,58,237,.7);}70%{transform:scale(1.05);box-shadow:0 0 0 12px rgba(124,58,237,0);}}
    @keyframes spin{to{transform:rotate(360deg);}}
    @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-8px);}}
    @keyframes glow{0%,100%{box-shadow:0 0 15px rgba(124,58,237,.4);}50%{box-shadow:0 0 40px rgba(124,58,237,.8),0 0 80px rgba(6,182,212,.3);}}
    @keyframes zoomCard{from{transform:scale(.95);opacity:0;}to{transform:scale(1);opacity:1;}}
    .fade-up{animation:fadeUp .5s ease both;}
    .fade-in{animation:fadeIn .4s ease both;}
    .floating{animation:float 3s ease-in-out infinite;}
    .glowing{animation:glow 2s ease-in-out infinite;}


    /* =========================
       📱 MOBILE RESPONSIVE
       ========================= */

    @media (max-width: 768px){

      body{
        font-size:14px;
      }

      h1{font-size:24px;}
      h2{font-size:20px;}
      h3{font-size:18px;}

      button{
        padding:10px 14px;
        font-size:14px;
      }

      input, textarea{
        font-size:14px;
      }

      /* reduce animation intensity for mobile */
      .floating{
        animation:float 4s ease-in-out infinite;
      }

    }

    /* Extra small devices */
    @media (max-width: 480px){

      body{
        font-size:13px;
      }

      h1{font-size:20px;}
      h2{font-size:18px;}

      button{
        padding:8px 12px;
      }

    }

  `}</style>
);

export default GlobalStyle;
