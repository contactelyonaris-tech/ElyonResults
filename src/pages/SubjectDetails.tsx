import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Clock, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const SubjectDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject, breakdown, studentData } = location.state || {};

  if (!subject || !breakdown || !studentData) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="container mx-auto">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-foreground mb-2">Subject Not Found</h2>
            <p className="text-muted-foreground">The requested subject details could not be loaded.</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate total score and max possible
  const totalScore = Object.entries(breakdown).reduce((sum, [key, value]) => {
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
  
  const maxTotal = Object.entries(breakdown).reduce((sum, [key]) => {
    const max = {
      test1: 15, test2: 15, quiz1: 10, quiz2: 10, midterm: 20, final: 25, extras: 5
    }[key] || 0;
    return sum + max;
  }, 0);
  
  const percentage = maxTotal > 0 ? Math.round((totalScore / maxTotal) * 100) : 0;

  const getScoreColor = (score: number, max: number) => {
    if (max === 0) return "text-muted-foreground";
    const pct = (score / max) * 100;
    if (pct >= 70) return "text-green-600";
    if (pct >= 50) return "text-yellow-500";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Back Button and Student Info */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          
          <div className="bg-primary/5 dark:bg-primary/10 p-6 rounded-lg border border-primary/20 dark:border-primary/30 mb-6">
            <h1 className="text-2xl font-bold text-primary dark:text-primary-foreground mb-4">{subject} - Performance Summary</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#104129] p-4 rounded-lg border border-[#0a2e1d] shadow-md">
                <p className="text-sm text-white/80 mb-1">Student Name</p>
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-white/10">
                  <span className="font-semibold text-white">{studentData.full_name}</span>
                </div>
              </div>
              <div className="bg-[#104129] p-4 rounded-lg border border-[#0a2e1d] shadow-md">
                <p className="text-sm text-white/80 mb-1">Admission ID</p>
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-white/10">
                  <span className="font-semibold text-white">{studentData.admission_id}</span>
                </div>
              </div>
              <div className="bg-[#104129] p-4 rounded-lg border border-[#0a2e1d] shadow-md">
                <p className="text-sm text-white/80 mb-1">Roll Number</p>
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-white/10">
                  <span className="font-semibold text-white">{studentData.roll_number || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Total Score Card */}
        <div className="mb-8">
          <Card className="border-primary/20 dark:border-primary/30 bg-primary/5 dark:bg-primary/10">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-primary dark:text-primary-foreground">Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <p className="text-sm text-primary dark:text-primary-foreground/90 mb-1">Total Score</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{totalScore}</span>
                    <span className="text-muted-foreground">/ {maxTotal}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mt-2">
                    {((totalScore / maxTotal) * 100).toFixed(1)}% of possible points
                  </p>
                </div>
                <div className="w-full md:w-1/2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-medium">{((totalScore / maxTotal) * 100).toFixed(1)}%</span>
                  </div>
                  <Progress value={(totalScore / maxTotal) * 100} className="h-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 mb-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Performance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {percentage >= 70 ? 'Excellent' : percentage >= 50 ? 'Good' : 'Needs Improvement'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {percentage >= 70 ? 'Keep up the good work!' : 'Review your assessments'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-warning/10">
                <TrendingUp className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Breakdown */}
        <Card className="border-[#0a2e1d] bg-[#104129]">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Assessment Breakdown</CardTitle>
            <p className="text-sm text-white/80">
              Detailed view of your performance in {subject}
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(breakdown).map(([key, value]) => {
                const { label, max } = {
                  test1: { label: 'Test 1', max: 15 },
                  test2: { label: 'Test 2', max: 15 },
                  quiz1: { label: 'Quiz 1', max: 10 },
                  quiz2: { label: 'Quiz 2', max: 10 },
                  midterm: { label: 'Midterm Exam', max: 20 },
                  final: { label: 'Final Exam', max: 25 },
                  extras: { label: 'Extras', max: 5 },
                }[key] || { label: key, max: 100 };

                const score = value as number;
                const percentage = Math.round((score / max) * 100);

                return (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-white">{label}</span>
                      <span className="font-medium text-white">
                        {score} / {max} ({Math.round((score / (max || 1)) * 100)}%)
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2 bg-[#0a2e1d]" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Notes Section */}
        <Card className="border-border/40 mt-6">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Teacher's Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/20 p-4 rounded-lg">
              <p className="text-muted-foreground">
                {percentage >= 80
                  ? 'Outstanding performance! Your consistent effort and understanding of the material is commendable.'
                  : percentage >= 60
                  ? 'Good work so far. Consider reviewing the following areas to improve your grade: [specific topics].'
                  : 'Please schedule a meeting to discuss strategies for improvement. Focus on: [specific areas]'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SubjectDetails;