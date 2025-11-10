"use client"

import { useState, useEffect } from "react"
import Navigation from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Download, Play, Trash2, Eye, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { type PredictionResponse } from "@/lib/api"

interface DetectionResult {
  success: boolean
  predictions: Array<{ label: string; probability: number }>
  final_prediction: { label: string; probability: number }
  message: string
  filename?: string
  timestamp?: string
}

export default function ResultsPage() {
  const router = useRouter()
  const [results, setResults] = useState<DetectionResult | null>(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get results from sessionStorage
    const storedResults = sessionStorage.getItem('detectionResults')
    const storedVideoUrl = sessionStorage.getItem('videoPreviewUrl')

    if (storedResults) {
      try {
        const parsedResults = JSON.parse(storedResults)
        setResults(parsedResults)
        if (storedVideoUrl) {
          setVideoPreviewUrl(storedVideoUrl)
        }
      } catch (error) {
        console.error('Error parsing stored results:', error)
      }
    }
    setLoading(false)
  }, [])

  // If no results, show message and redirect option
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
        <Navigation />
        <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-center text-gray-600 dark:text-gray-400">Loading results...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
        <Navigation />
        <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <Card className="max-w-2xl mx-auto mt-8">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <AlertCircle className="w-12 h-12 mx-auto text-gray-400" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    No Detection Results Found
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Please upload a video for analysis first.
                  </p>
                  <Link href="/detect">
                    <Button className="mt-4">
                      <Play className="w-4 h-4 mr-2" />
                      Start Detection
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  const finalPrediction = results.final_prediction
  const isFight = finalPrediction.label === "Fight"
  
  // Get probabilities from predictions array
  const fightPrediction = results.predictions.find(p => p.label === "Fight")
  const noFightPrediction = results.predictions.find(p => p.label === "No_Fight")
  const fightProbability = fightPrediction?.probability || 0
  const noFightProbability = noFightPrediction?.probability || 0

  // Calculate stats
  const totalEvents = 1 // Single prediction from API
  const violenceDetected = isFight ? 1 : 0
  const avgConfidence = Math.round(finalPrediction.probability * 100)
  const sessionDate = results.timestamp ? new Date(results.timestamp) : new Date()

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      <Navigation />
      
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">Detection Results</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Analysis completed • {results.filename || "Video"} • {sessionDate.toLocaleString()}
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className={`border-2 ${isFight ? 'border-red-200 dark:border-red-900/50' : 'border-green-200 dark:border-green-900/50'}`}>
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400 font-semibold">Prediction</p>
                  <p className={`text-3xl font-bold tracking-tight ${isFight ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                    {finalPrediction.label.replace('_', ' ')}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    {Math.round(finalPrediction.probability * 100)}% confidence
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200 dark:border-purple-900/50">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400 font-semibold">Fight Probability</p>
                  <p className="text-5xl font-bold text-red-600 dark:text-red-400 tracking-tight">
                    {Math.round(fightProbability * 100)}<span className="text-2xl">%</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">violence detected</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-200 dark:border-green-900/50">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400 font-semibold">No Fight Probability</p>
                  <p className="text-5xl font-bold text-green-600 dark:text-green-400 tracking-tight">
                    {Math.round(noFightProbability * 100)}<span className="text-2xl">%</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">no violence</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-200 dark:border-blue-900/50">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400 font-semibold">Confidence</p>
                  <p className="text-5xl font-bold text-blue-600 dark:text-blue-400 tracking-tight">
                    {avgConfidence}<span className="text-2xl">%</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">detection accuracy</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Video Preview</CardTitle>
                  <CardDescription className="text-xs">Analyzed video: {results.filename || "Video"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-900 dark:bg-gray-950 rounded-lg overflow-hidden mb-4">
                    {videoPreviewUrl ? (
                      <video
                        src={videoPreviewUrl}
                        className="w-full h-full object-contain"
                        controls
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                        <p className="text-sm">Video preview not available</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3">
                    {videoPreviewUrl && (
                      <Button 
                        className="flex-1 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white text-sm"
                        onClick={() => {
                          const video = document.querySelector('video')
                          if (video) {
                            video.play()
                          }
                        }}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Play Video
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      className="text-sm"
                      onClick={() => {
                        const dataStr = JSON.stringify(results, null, 2)
                        const dataBlob = new Blob([dataStr], { type: 'application/json' })
                        const url = URL.createObjectURL(dataBlob)
                        const link = document.createElement('a')
                        link.href = url
                        link.download = `detection-results-${Date.now()}.json`
                        link.click()
                        URL.revokeObjectURL(url)
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export JSON
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Prediction Results Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Prediction Results</CardTitle>
                  <CardDescription className="text-xs">Detailed prediction probabilities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Label</TableHead>
                          <TableHead className="text-xs">Probability</TableHead>
                          <TableHead className="text-xs">Confidence</TableHead>
                          <TableHead className="text-xs">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {results.predictions.map((prediction, index) => {
                          const probabilityPercent = Math.round(prediction.probability * 100)
                          const isFinal = prediction.label === finalPrediction.label
                          return (
                            <TableRow key={index}>
                              <TableCell className="text-sm font-medium">
                                {prediction.label.replace('_', ' ')}
                                {isFinal && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    Final
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-sm font-mono">{prediction.probability.toFixed(3)}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div className="w-full max-w-[100px] h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${prediction.label === 'Fight' ? 'bg-red-600 dark:bg-red-500' : 'bg-green-600 dark:bg-green-500'}`}
                                      style={{ width: `${probabilityPercent}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-bold">{probabilityPercent}%</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={prediction.label === "Fight" ? "destructive" : "default"}
                                  className={
                                    prediction.label === "Fight"
                                      ? "bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 text-xs"
                                      : "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 text-xs"
                                  }
                                >
                                  {prediction.label === "Fight" ? "Violence" : "Safe"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                      <strong>Message:</strong> {results.message}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      <strong>Final Prediction:</strong> {finalPrediction.label.replace('_', ' ')} 
                      {' '}with {Math.round(finalPrediction.probability * 100)}% confidence
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Prediction Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Prediction Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-600 dark:text-gray-400 font-semibold">Fight</span>
                        <span className="text-lg font-bold text-red-600 dark:text-red-400">
                          {Math.round(fightProbability * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500" style={{ width: `${fightProbability * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-600 dark:text-gray-400 font-semibold">No Fight</span>
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                          {Math.round(noFightProbability * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${noFightProbability * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/detect" className="block">
                    <Button variant="outline" className="w-full justify-start text-sm">
                      <Play className="w-4 h-4 mr-2" />
                      New Detection
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full justify-start text-sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 text-sm"
                    onClick={() => {
                      sessionStorage.removeItem('detectionResults')
                      sessionStorage.removeItem('videoPreviewUrl')
                      router.push('/detect')
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear Results
                  </Button>
                </CardContent>
              </Card>

              {/* Session Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Session Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Date</span>
                    <span className="font-semibold">{sessionDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Time</span>
                    <span className="font-semibold">{sessionDate.toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Filename</span>
                    <span className="font-semibold truncate ml-2 max-w-[150px]" title={results.filename}>
                      {results.filename || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Status</span>
                    <span className="font-semibold">
                      <Badge variant={results.success ? "default" : "destructive"} className="text-xs">
                        {results.success ? "Success" : "Failed"}
                      </Badge>
                    </span>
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