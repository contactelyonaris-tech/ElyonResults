import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, ArrowRight, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ForgotIdModal } from "@/components/ForgotIdModal";
import { supabase } from "@/lib/supabase";
import logo from "@/assets/logo.png";

const Login = () => {
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (tapCount >= 5) {
      navigate('/admin/login');
    }
  }, [tapCount, navigate]);

  const handleLogoClick = () => {
    setTapCount(prev => prev + 1);
    
    // Reset counter after 3 seconds
    setTimeout(() => {
      setTapCount(0);
    }, 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, let's check the table structure by fetching one row
      const { data: sampleData } = await supabase
        .from('students_1')
        .select('*')
        .limit(1)
        .single();
      
      console.log('Sample data structure:', sampleData);
      
      // Then try to log in with the provided credentials
      const { data, error } = await supabase
        .from('students_1')
        .select('*')  // Select all fields to see what's available
        .eq('admission_id', studentId.toUpperCase())
        .eq('password', password)
        .maybeSingle();
        
      console.log('Login response:', { data, error });

      if (error) {
        toast.error("Login Error", {
          description: "An error occurred while logging in. Please try again.",
        });
        console.error('Login error:', error);
      } else if (data) {
        toast.success("Welcome back!", {
          description: "Redirecting to your dashboard...",
        });
        setTimeout(() => {
          navigate("/dashboard", { state: { studentData: data } });
        }, 500);
      } else {
        toast.error("Invalid Credentials", {
          description: "Please check your Student ID and Password.",
        });
      }
    } catch (err) {
      toast.error("Connection Error", {
        description: "Could not connect to the server.",
      });
      console.error('Connection error:', err);
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Subtle background pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
        }}
      />

      {/* Decorative gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.08, 0.05],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-radial from-primary/30 to-transparent rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-radial from-primary/20 to-transparent rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Logo and branding */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 text-center"
        >
          <div 
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-white shadow-xl border border-border mb-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={handleLogoClick}
            title={tapCount > 0 ? `${5 - tapCount} more taps for admin access` : ''}
          >
            <img src={logo} alt="School Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Student Results Portal
          </h1>
          <p className="text-muted-foreground flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Access your academic records securely
          </p>
        </motion.div>

        {/* Login card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="glass-card p-8 glow-effect">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Student ID
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Enter your unique Student ID"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="pl-12 h-14 text-base glass-input rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-14 text-base glass-input rounded-xl"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !studentId || !password}
                className="w-full h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl group transition-all duration-300"
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                  />
                ) : (
                  <>
                    Access Portal
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-border">
              <button
                onClick={() => setIsForgotModalOpen(true)}
                className="w-full text-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Forgot your Student ID?
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      <ForgotIdModal 
        isOpen={isForgotModalOpen} 
        onClose={() => setIsForgotModalOpen(false)} 
      />
    </div>
  );
};

export default Login;
