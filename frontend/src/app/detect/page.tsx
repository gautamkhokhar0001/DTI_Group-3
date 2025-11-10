"use client"

import { useState, useRef, useEffect } from "react"
import Navigation from "@/components/Navigation"
import StatusIndicator from "@/components/StatusIndicator"
import LoadingProgress from "@/components/LoadingProgress"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Camera, Upload, Play, Square, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import { predictVideo, checkHealth, type PredictionResponse } from "@/lib/api"

export default function DetectPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [activeTab, setActiveTab] = useState("camera")
  const [isDetecting, setIsDetecting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [confidence, setConfidence] = useState([75])
  const [autoAlert, setAutoAlert] = useState(true)
  const [saveResults, setSaveResults] = useState(true)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [apiHealth, setApiHealth] = useState<"healthy" | "unhealthy" | "checking" | null>(null)

  const startCamera = async () => {
    try {
      setCameraError("")
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" },
        audio: false 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
        setIsCameraActive(true)
      }
    } catch (error) {
      console.error("Camera error:", error)
      setCameraError("Unable to access camera. Please check permissions.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
      setIsCameraActive(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('video/')) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setFilePreviewUrl(url)
      
      // Stop camera if it's running
      if (isCameraActive) {
        stopCamera()
      }
    }
  }

  const handleChooseFileClick = () => {
    fileInputRef.current?.click()
  }

  // Check API health on mount
  useEffect(() => {
    const checkApiHealth = async () => {
      setApiHealth("checking")
      try {
        const health = await checkHealth()
        setApiHealth(health.status === "healthy" ? "healthy" : "unhealthy")
      } catch (error) {
        setApiHealth("unhealthy")
        console.error("API health check failed:", error)
      }
    }
    checkApiHealth()
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl)
      }
    }
  }, [])

  // Stop camera when switching to file tab
  useEffect(() => {
    if (activeTab === "file" && isCameraActive) {
      stopCamera()
    }
  }, [activeTab])

  const handleStartDetection = async () => {
    // Only file upload is supported by the API
    if (activeTab === "file" && !selectedFile) {
      setCameraError("Please select a video file first")
      return
    }

    if (activeTab === "camera") {
      setCameraError("Camera recording is not yet supported. Please use file upload.")
      return
    }

    if (!selectedFile) {
      setError("No file selected")
      return
    }

    setIsDetecting(true)
    setProgress(0)
    setUploadProgress(0)
    setError(null)
    setCameraError("")

    try {
      // Simulate upload progress (since fetch doesn't provide upload progress easily)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 5
        })
      }, 200)

      // Upload video and get prediction
      const response: PredictionResponse = await predictVideo(selectedFile)
      
      clearInterval(progressInterval)
      setUploadProgress(100)
      setProgress(100)

      // Store results in sessionStorage
      sessionStorage.setItem('detectionResults', JSON.stringify({
        ...response,
        filename: selectedFile.name,
        timestamp: new Date().toISOString(),
      }))
      sessionStorage.setItem('videoPreviewUrl', filePreviewUrl || '')

      // Navigate to results page
      setTimeout(() => {
        router.push("/results")
      }, 500)
    } catch (err) {
      setIsDetecting(false)
      setProgress(0)
      setUploadProgress(0)
      const errorMessage = err instanceof Error ? err.message : "Failed to process video"
      setError(errorMessage)
      setCameraError(errorMessage)
      console.error("Detection error:", err)
    }
  }

  const handleStopDetection = () => {
    setIsDetecting(false)
    setProgress(0)
    setUploadProgress(0)
    setError(null)
  }

  // Only file upload is supported, and API must be healthy
  const canStartDetection = activeTab === "file" && selectedFile && !isDetecting && apiHealth === "healthy"

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      <Navigation />
      
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Violence Detection</h1>
              {apiHealth && (
                <StatusIndicator 
                  status={apiHealth === "healthy" ? "idle" : apiHealth === "checking" ? "detecting" : "error"}
                  label={apiHealth === "healthy" ? "API Ready" : apiHealth === "checking" ? "Checking..." : "API Unavailable"}
                />
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Configure and start real-time video analysis</p>
            {apiHealth === "unhealthy" && (
              <p className="text-xs text-red-500 mt-2">
                Warning: Backend API is unavailable. Please ensure the server is running on localhost:8000
              </p>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content - Video Source & Preview */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video Source Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Video Source</CardTitle>
                  <CardDescription className="text-xs">Select your video input source</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="camera" className="text-sm">
                        <Camera className="w-4 h-4 mr-2" />
                        Camera
                      </TabsTrigger>
                      <TabsTrigger value="file" className="text-sm">
                        <Upload className="w-4 h-4 mr-2" />
                        File
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="camera" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="camera-select" className="text-sm">Camera Device</Label>
                        <select
                          id="camera-select"
                          className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                          disabled
                        >
                          <option>Default Camera</option>
                          <option>USB Camera 1</option>
                          <option>USB Camera 2</option>
                        </select>
                      </div>
                      <Button
                        onClick={isCameraActive ? stopCamera : startCamera}
                        variant={isCameraActive ? "destructive" : "default"}
                        className="w-full text-sm"
                        disabled
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        {isCameraActive ? "Stop Camera" : "Open Camera"}
                      </Button>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Camera recording is not yet supported. Please use file upload for video analysis.
                      </p>
                      {cameraError && activeTab === "camera" && (
                        <p className="text-xs text-red-500">{cameraError}</p>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="file" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="video-file" className="text-sm">Upload Video File</Label>
                        <input
                          ref={fileInputRef}
                          id="video-file"
                          type="file"
                          accept="video/*"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                        <Button
                          onClick={handleChooseFileClick}
                          variant="outline"
                          className="w-full text-sm"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Choose File
                        </Button>
                        {selectedFile && (
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Selected: {selectedFile.name}
                          </p>
                        )}
                      </div>
                      {(cameraError || error) && activeTab === "file" && (
                        <p className="text-xs text-red-500">{cameraError || error}</p>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Video Preview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Video Preview</CardTitle>
                    <StatusIndicator 
                      status={isDetecting ? "detecting" : "idle"} 
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-900 dark:bg-gray-950 rounded-lg flex items-center justify-center relative overflow-hidden">
                    {/* Camera Feed */}
                    {activeTab === "camera" && (
                      <>
                        <video
                          ref={videoRef}
                          className="w-full h-full object-cover"
                          playsInline
                          muted
                        />
                        {!isCameraActive && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center text-gray-400 dark:text-gray-500">
                              <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">Camera inactive</p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                    
                    {/* File Preview */}
                    {activeTab === "file" && (
                      <>
                        {filePreviewUrl ? (
                          <video
                            src={filePreviewUrl}
                            className="w-full h-full object-contain"
                            controls
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center text-gray-400 dark:text-gray-500">
                              <Upload className="w-12 h-12 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">No file selected</p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                    
                    {isDetecting && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-white text-center">
                          <div className="animate-pulse text-xl font-bold mb-2">
                            Analyzing...
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Control Buttons */}
                  <div className="flex gap-3 mt-4">
                    {!isDetecting ? (
                      <Button
                        onClick={handleStartDetection}
                        disabled={!canStartDetection}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Detection
                      </Button>
                    ) : (
                      <Button
                        onClick={handleStopDetection}
                        variant="destructive"
                        className="flex-1 text-sm"
                      >
                        <Square className="w-4 h-4 mr-2" />
                        Stop Detection
                      </Button>
                    )}
                  </div>

                  {/* Progress */}
                  {isDetecting && (
                    <div className="mt-4 space-y-2">
                      <LoadingProgress progress={uploadProgress} label="Uploading" />
                      {uploadProgress >= 90 && (
                        <LoadingProgress progress={progress} label="Analyzing" />
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Settings */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Settings className="w-5 h-5" />
                    Detection Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Confidence Threshold */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Confidence Threshold</Label>
                      <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                        {confidence[0]}%
                      </span>
                    </div>
                    <Slider
                      value={confidence}
                      onValueChange={setConfidence}
                      min={0}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Minimum confidence level to trigger detection
                    </p>
                  </div>

                  {/* Auto Alert */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm">Auto Alert</Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Send instant notifications
                      </p>
                    </div>
                    <Switch checked={autoAlert} onCheckedChange={setAutoAlert} />
                  </div>

                  {/* Save Results */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm">Save Results</Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Store detection data
                      </p>
                    </div>
                    <Switch checked={saveResults} onCheckedChange={setSaveResults} />
                  </div>
                </CardContent>
              </Card>

              {/* Stats Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Session Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Frames Processed</span>
                    <span className="text-sm font-semibold">0</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Detections</span>
                    <span className="text-sm font-semibold">0</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Processing Time</span>
                    <span className="text-sm font-semibold">0s</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}