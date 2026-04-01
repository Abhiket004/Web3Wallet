import { useEffect, useRef, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function NavBar({ currentThemeSetting, setCurrentThemeSetting, wallet, isAuthenticated, setIsAuthenticated, authService }) {

    const btnRef = useRef();
    const url = useRef();
    url.current = window.location.href;
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const changeTheme = (e) => {
        const newTheme = currentThemeSetting === "dark" ? "light" : "dark";
        const label = newTheme === "dark" ? "Change to light theme" : "Change to dark theme";
        const button = e.currentTarget;
        const isChecked = button.getAttribute('aria-checked') === 'true';

        button.setAttribute('aria-checked', !isChecked);
        e.target.setAttribute("aria-label", label);
        document.querySelector("html").setAttribute("data-theme", newTheme);
        localStorage.setItem("theme", newTheme);
        setCurrentThemeSetting(newTheme);
    }
    
    useEffect(() => {
        const button = btnRef.current;
        const isDarkTheme = currentThemeSetting === "dark";
        button.setAttribute('aria-checked', isDarkTheme);
        document.querySelector("html").setAttribute("data-theme", currentThemeSetting);
        
    }, [currentThemeSetting]);

    const handleLogin = async () => {
        if (!wallet || !authService) return;
        try {
            setIsLoggingIn(true);
            const success = await authService.login(wallet);
            if (success) {
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error("Login failed:", error);
            alert("Login failed. Check console for details.");
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleLogout = () => {
        if (authService) {
            authService.logout();
            setIsAuthenticated(false);
        }
    };

    return (
        <nav className="items-center flex justify-between w-[97%] px-1 sm:px-4 max-w-[370px] sm:max-w-none mx-auto py-4 sm:py-6">
            <div className=" flex gap-16 items-center">
                <div className=" flex gap-1 sm:gap-2 items-center">
                    <a href="/" >
                        <svg width='34' height="34" viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                            <path d="M20 10 L 50 50 L 20 90 L 50 70 L 20 10" stroke="none" strokeWidth="4" strokeLinejoin="round"/>
                            <path d="M80 10 L 50 50 L 80 90 L 50 30 L 80 10" stroke="none" strokeWidth="4" strokeLinejoin="round"/>
                        </svg>
                    </a>

                    <a href="/">
                        <h1 className='text-2xl sm:text-3xl font-semibold'>Web3 Wallet</h1>
                    </a>
                </div>
                
                
                {url.current.split('/')[3] === '' && <div className="hidden sm:flex gap-5 self-end">
                    <a href="#features">
                        <h3 className='text-lg transition-all duration-100 hover:text-[var(--primary-button-bg)]'>Features</h3>
                    </a>
                    <a href="#how-it-works">
                        <h3 className='text-lg transition-all duration-100 hover:text-[var(--primary-button-bg)]'>How it works</h3>
                    </a>
                    
                </div>}
            </div>
            <div className="flex justify-between gap-3 sm:gap-4 items-center">
                
                {wallet && !isAuthenticated && (
                    <button 
                        onClick={handleLogin} 
                        disabled={isLoggingIn}
                        className="px-4 py-2 bg-[var(--primary-button-bg)] text-white rounded-lg hover:opacity-90 font-medium whitespace-nowrap"
                    >
                        {isLoggingIn ? "Signing in..." : "Sign-In"}
                    </button>
                )}
                
                {isAuthenticated && (
                    <button 
                        onClick={handleLogout} 
                        className="px-4 py-2 bg-red-600/90 text-white rounded-lg hover:bg-red-700 font-medium whitespace-nowrap"
                    >
                        Log Out
                    </button>
                )}

                <button ref={btnRef} type="button" role="switch" data-theme-toggle aria-label="Change to light theme" onClick={changeTheme} aria-checked="false" value="on" className="p-2 transition-all hover:bg-[var(--toggle-bg)] hover-text-purple-400 rounded-lg">
                    {currentThemeSetting === 'dark' ? <Sun color="white" className="w-5 h-5" />
                    : <Moon color="black" className="w-5 h-5" />}
                </button>
            </div>
        </nav>
    )
}