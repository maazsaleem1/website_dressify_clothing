import React, { useEffect, useState } from "react";

const DarkLightToggle = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("dressify-theme");
    const dark = saved ? saved === "dark" : false;
    setIsDark(dark);
    document.body.classList.toggle("dark", dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.body.classList.toggle("dark", next);
    localStorage.setItem("dressify-theme", next ? "dark" : "light");
  };

  return (
    <div className="sidebar-btn dark-light-btn">
      <div className="dark-light">
        <div className="theme-layout-version" onClick={toggleTheme}>
          {isDark ? "Light" : "Dark"}
        </div>
      </div>
    </div>
  );
};

export default DarkLightToggle;
