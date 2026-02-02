import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, Loader2, Upload, Download, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

type Student = {
  id: string;
  admission_id: string;
  full_name: string;
  section: string;
  sex: string;
  subjects?: {
    name: string;
    marks: number;
    grade: string;
    teacher_notes: string;
  }[];
  created_at: string;
};

type StudentReport = {
  id: string;
  title: string;
  description: string;
  created_at: string;
  student_id: string;
  student?: Student | Student[];
  students_1?: Student;
};

export default function Admin() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [reports, setReports] = useState<StudentReport[]>([]);
  const [newReport, setNewReport] = useState({
    title: '',
    description: '',
    studentId: ''
  });
  const [isAddingReport, setIsAddingReport] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select(`
          id,
          title,
          description,
          created_at,
          student:student_id (
            id,
            admission_id,
            full_name,
            section
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform the data to match our expected format
      const formattedData = data?.map((report: any) => {
        // Safely access student data with proper type checking
        const studentData = Array.isArray(report.student) ? report.student[0] : report.student;
        
        const formattedReport: StudentReport = {
          id: report.id,
          title: report.title,
          description: report.description,
          created_at: report.created_at,
          student_id: studentData?.id,
          students_1: studentData,
          student: studentData
        };
        
        return formattedReport;
      }) || [];
      
      setReports(formattedData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      
      // Check if the error is because the table doesn't exist
      if (error.message?.includes('relation "reports" does not exist')) {
        toast.error('Reports table not found. Please check your database setup.');
      } else {
        toast.error('Failed to load reports');
      }
    }
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReport.title || !newReport.description || !newReport.studentId) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const reportData = {
        title: newReport.title,
        description: newReport.description,
        student_id: newReport.studentId,
        created_by: user?.id
      };

      console.log('Submitting report:', reportData);

      const { data, error } = await supabase
        .from('reports')
        .insert([reportData])
        .select();

      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }
      
      if (data) {
        console.log('Report added successfully:', data);
        await fetchReports();
        setNewReport({ title: '', description: '', studentId: '' });
        setIsAddingReport(false);
        toast.success('Report added successfully');
      }
    } catch (error) {
      console.error('Error adding report:', error);
      
      if (error.code === '42P01') { // Table doesn't exist
        toast.error('Reports table not found. Please check your database setup.');
      } else {
        toast.error(`Failed to add report: ${error.message}`);
      }
    }
  };

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('students_1')
        .select('*')
        .order('full_name', { ascending: true });

      if (error) throw error;
      
      if (data) {
        console.log('Fetched student data:', data);
        // Sort students alphabetically by name
        const sortedData = [...data].sort((a, b) => 
          a.full_name.localeCompare(b.full_name)
        );
        setStudents(sortedData);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load student records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([
          fetchStudents(),
          fetchReports()
        ]);
      } catch (error) {
        console.error('Initialization error:', error);
      }
    };
    
    init();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      // In a real app, you would upload this to your backend
      // For now, we'll simulate a successful upload
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Refresh the student list
      await fetchStudents();
      
      toast.success('Student records uploaded successfully');
      setSelectedFile(null);
      
      // Clear the file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload student records');
    } finally {
      setIsUploading(false);
    }
  };
  
  const handleDownloadTemplate = () => {
    // Create a CSV template
    const csvContent = [
      'admission_id,full_name,class,subject,marks,grade,teacher_notes',
      'STD001,John Doe,10A,Mathematics,85,A,Excellent performance',
      'STD001,John Doe,10A,Science,78,B,Good effort',
      'STD002,Jane Smith,10B,Mathematics,92,A+,Outstanding!',
      'STD002,Jane Smith,10B,Science,88,A,Great participation'
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student_records_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#104129' }}>
      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          {user && (
            <p className="text-white">
              Welcome back, {user.name} ({user.role})
            </p>
          )}
        </div>
        <Button variant="outline" onClick={handleLogout} className="gap-2">
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
      
      <Tabs defaultValue="students" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="upload">Bulk Upload</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Student Records</CardTitle>
              <CardDescription>View and manage student records and performance.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admission ID</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Sex</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          <p className="text-sm text-muted-foreground">Loading student records...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : students.length > 0 ? (
                    students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.admission_id}</TableCell>
                        <TableCell>{student.full_name}</TableCell>
                        <TableCell>{student.section}</TableCell>
                        <TableCell>
                          {student.sex || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => {
                              setSelectedStudent(student);
                              setIsDetailsOpen(true);
                            }}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <p className="text-muted-foreground">No student records found.</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleDownloadTemplate}
                            className="gap-2"
                          >
                            <Download className="h-4 w-4" />
                            Download Template
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle>Bulk Upload</CardTitle>
              <CardDescription>Upload student records in bulk using a CSV file.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="grid w-full max-w-md items-center gap-1.5">
                  <Label htmlFor="file-upload">CSV File</Label>
                  <Input 
                    id="file-upload"
                    type="file" 
                    accept=".csv" 
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleUpload} 
                    disabled={!selectedFile || isUploading}
                    className="gap-2"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Upload and Process
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={handleDownloadTemplate}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download Template
                  </Button>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-md">
                  <h3 className="font-medium mb-2">CSV Format:</h3>
                  <div className="overflow-x-auto">
                    <pre className="text-sm bg-background p-3 rounded-md overflow-x-auto">
                      admission_id,full_name,class,subject,marks,grade,teacher_notes
                      STD001,John Doe,10A,Mathematics,85,A,Excellent performance
                      STD001,John Doe,10A,Science,78,B,Good effort
                    </pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Student Reports</CardTitle>
                  <CardDescription>View and manage student reports.</CardDescription>
                </div>
                <Button onClick={() => setIsAddingReport(true)}>
                  Add Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {reports.length > 0 ? (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Section</TableHead>
                        <TableHead>Report Title</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.map((report) => {
                        const student = report.students_1;
                        return (
                          <TableRow key={report.id}>
                            <TableCell className="font-medium">
                              {student?.full_name || 'Unknown'}
                              <p className="text-sm text-muted-foreground">{student?.admission_id}</p>
                            </TableCell>
                            <TableCell>{student?.section || 'N/A'}</TableCell>
                            <TableCell>{report.title}</TableCell>
                            <TableCell className="max-w-xs truncate">{report.description}</TableCell>
                            <TableCell>
                              {new Date(report.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">No reports found</p>
                  <Button onClick={() => setIsAddingReport(true)}>
                    Create your first report
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
      
      {/* Student Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-center">
              <DialogTitle>Student Details</DialogTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsDetailsOpen(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {selectedStudent && (
              <DialogDescription>
                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Admission ID</p>
                      <p>{selectedStudent.admission_id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Full Name</p>
                      <p>{selectedStudent.full_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Section</p>
                      <p>{selectedStudent.section}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Sex</p>
                      <p>{selectedStudent.sex || 'N/A'}</p>
                    </div>
                  </div>
                  
                  {selectedStudent.subjects && selectedStudent.subjects.length > 0 ? (
                    <div className="mt-6">
                      <h3 className="text-lg font-medium mb-4">Academic Performance</h3>
                      <div className="border rounded-md">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject</TableHead>
                              <TableHead className="text-right">Marks</TableHead>
                              <TableHead className="text-right">Grade</TableHead>
                              <TableHead>Teacher's Notes</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedStudent.subjects.map((subject, index) => (
                              <TableRow key={index}>
                                <TableCell>{subject.name}</TableCell>
                                <TableCell className="text-right">{subject.marks}</TableCell>
                                <TableCell className="text-right">{subject.grade}</TableCell>
                                <TableCell>{subject.teacher_notes}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      No academic records found for this student.
                    </div>
                  )}
                </div>
              </DialogDescription>
            )}
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Add Report Dialog */}
      <Dialog open={isAddingReport} onOpenChange={setIsAddingReport}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Report</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddReport}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="student">Student</Label>
                <select
                  id="student"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newReport.studentId}
                  onChange={(e) => setNewReport({...newReport, studentId: e.target.value})}
                  required
                >
                  <option value="">Select a student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.full_name} ({student.admission_id}) - {student.section}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Report title"
                  value={newReport.title}
                  onChange={(e) => setNewReport({...newReport, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter report details..."
                  value={newReport.description}
                  onChange={(e) => setNewReport({...newReport, description: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddingReport(false);
                  setNewReport({ title: '', description: '', studentId: '' });
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Save Report</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
