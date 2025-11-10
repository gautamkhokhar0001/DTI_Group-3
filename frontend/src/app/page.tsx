"use client"

import Link from "next/link"
import Navigation from "@/components/Navigation"
import StatusIndicator from "@/components/StatusIndicator"
import { Play, Shield, Zap, Eye, ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      <Navigation />
      
      {/* Hero Section */}
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Status Indicator */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
              <StatusIndicator status="idle" label="System Ready" />
            </div>
          </div>

          {/* Main Hero Content */}
          <div className="text-center space-y-8 mb-16">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
              Real-time Violence
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-purple-500 bg-clip-text text-transparent">
                Detection
              </span>
            </h1>
            
            <p className="max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
              Advanced AI-powered violence detection using MoViNet models. 
              Monitor video streams in real-time with high accuracy and instant alerts.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/detect"
                className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl font-semibold shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all hover:scale-105 text-sm"
              >
                <Play className="w-5 h-5" />
                Start Detection
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link
                href="/results"
                className="flex items-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl font-semibold border-2 border-gray-200 dark:border-gray-700 hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-sm"
              >
                <Eye className="w-5 h-5" />
                View Results
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-20">
            {/* Feature 1 */}
            <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Real-time Processing
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Instant analysis of video streams with minimal latency using optimized MoViNet architecture.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                High Accuracy
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Advanced deep learning models trained on diverse datasets for reliable detection.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Multiple Sources
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Support for camera feeds, live streams, and video file uploads for flexible monitoring.
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="mt-20 bg-gradient-to-r from-purple-600 to-purple-500 rounded-2xl p-8 sm:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center text-white">
              <div>
                <div className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">99.2%</div>
                <div className="text-sm text-purple-100">Accuracy Rate</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">&lt;100ms</div>
                <div className="text-sm text-purple-100">Processing Time</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">24/7</div>
                <div className="text-sm text-purple-100">Monitoring</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}