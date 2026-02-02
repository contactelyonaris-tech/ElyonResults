import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Phone, X, Send, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

interface ForgotIdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ForgotIdModal = ({ isOpen, onClose }: ForgotIdModalProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [foundStudentId, setFoundStudentId] = useState<string | null>(null);
  const [error, setError] = useState<{message: string; isNotFound: boolean} | null>(null);

  const normalizePhone = (phone: string) => {
    // Remove all non-digit characters and leading zeros
    return phone.replace(/\D/g, '').replace(/^0+/, '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const normalizedPhone = normalizePhone(phone.trim());
      const searchName = name.trim().toLowerCase();
      
      // First try: Exact phone match with flexible name matching
      let { data, error } = await supabase
        .from('students_1')
        .select('admission_id, full_name, phone')
        .eq('phone', normalizedPhone)
        .ilike('full_name', `%${searchName}%`)
        .maybeSingle();

      // Second try: If no match, try with just the phone number
      if (!data && normalizedPhone) {
        const { data: phoneMatch } = await supabase
          .from('students_1')
          .select('admission_id, full_name, phone')
          .eq('phone', normalizedPhone)
          .maybeSingle();
        
        if (phoneMatch) {
          data = phoneMatch;
        }
      }

      // Third try: If still no match, try with just the name (in case phone format is different)
      if (!data && searchName) {
        const { data: nameMatch } = await supabase
          .from('students_1')
          .select('admission_id, full_name, phone')
          .ilike('full_name', `%${searchName}%`)
          .limit(1);
        
        if (nameMatch && nameMatch.length > 0) {
          data = nameMatch[0];
        }
      }

      if (error) {
        console.error('Database error:', error);
        setError({
          message: 'Error connecting to the database. Please try again later.',
          isNotFound: false
        });
      } else if (data?.admission_id) {
        console.log('Found student:', { id: data.admission_id, name: data.full_name, phone: data.phone });
        setFoundStudentId(data.admission_id);
        setIsSubmitted(true);
      } else {
        console.log('No student found with:', { name: searchName, phone: normalizedPhone });
        setError({
          message: 'No student found with the provided information. Please check your details and try again.',
          isNotFound: true
        });
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError({
        message: 'An unexpected error occurred. Please check your connection and try again.',
        isNotFound: false
      });
    }

    setIsLoading(false);
  };

  const handleClose = () => {
    setName("");
    setPhone("");
    setIsSubmitted(false);
    setFoundStudentId(null);
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
          >
            <div className="glass-card p-6 mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">
                  Recover Student ID
                </h2>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    <p className="text-sm text-muted-foreground">
                      Enter your full name and phone number to recover your Student ID.
                    </p>

                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-11 h-12 glass-input"
                        required
                      />
                    </div>

                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="tel"
                        placeholder="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pl-11 h-12 glass-input"
                        required
                      />
                    </div>

                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                          error.isNotFound 
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
                        }`}
                      >
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{error.message}</span>
                      </motion.div>
                    )}

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                        />
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Recover Student ID
                        </>
                      )}
                    </Button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", delay: 0.1 }}
                      className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4"
                    >
                      <CheckCircle className="w-8 h-8 text-success" />
                    </motion.div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Student ID Found!
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      Your Student ID is:
                    </p>
                    <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-4">
                      <p className="text-2xl font-bold text-primary font-mono">
                        {foundStudentId}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mb-4">
                      Please save this ID for future logins.
                    </p>
                    <Button onClick={handleClose} variant="outline" className="border-border">
                      Close
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
