"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Shield, Heart, Clock } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LoginPage() {
  const [rut, setRut] = useState("")

  const formatRUT = (value: string) => {
    // Remove all non-numeric characters except 'k' or 'K'
    const cleaned = value.replace(/[^0-9kK]/g, "")

    if (cleaned.length <= 1) return cleaned

    // Add dots and dash formatting
    const body = cleaned.slice(0, -1)
    const dv = cleaned.slice(-1)

    // Add dots every 3 digits from right to left
    const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".")

    return `${formattedBody}-${dv}`
  }

  const handleRutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatRUT(e.target.value)
    setRut(formatted)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Welcome Section */}
      <div className="flex-1 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-8 flex flex-col justify-center text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 max-w-md">
          <div className="mb-8">
            <div className="bg-white rounded-2xl p-4 inline-block mb-6">
              <Image
                src="/images/infocar-logo.png"
                alt="InfoCAR Logo"
                width={200}
                height={60}
                className="h-12 w-auto"
              />
            </div>
          </div>

          <h1 className="text-4xl font-bold mb-4">Bienvenido a InfoCAR</h1>
          <p className="text-xl text-blue-100 mb-8">Tu portal de información y comunicación institucional</p>

          <div className="space-y-4">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center space-x-3">
                <Heart className="h-6 w-6 text-blue-200" />
                <div>
                  <h3 className="font-semibold text-white">Cuidado Integral</h3>
                  <p className="text-sm text-blue-100">Salud y bienestar para todos</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center space-x-3">
                <Clock className="h-6 w-6 text-blue-200" />
                <div>
                  <h3 className="font-semibold text-white">Atención Continua</h3>
                  <p className="text-sm text-blue-100">24/7 a tu servicio</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="absolute bottom-4 left-8 text-sm text-blue-200">Sistema InfoCAR • Versión 2.0 • 2025</div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-blue-600 rounded-2xl p-4 inline-block mb-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Bienvenido!</h2>
            <p className="text-gray-600">Ingresa a tu portal InfoCAR</p>
          </div>

          <form className="space-y-6">
            <div>
              <Label htmlFor="rut" className="text-sm font-medium text-gray-700">
                RUT del Funcionario
              </Label>
              <Input
                id="rut"
                type="text"
                value={rut}
                onChange={handleRutChange}
                placeholder="12345678-9"
                className="mt-1 h-12 text-lg"
                maxLength={12}
              />
            </div>

            <Button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium" asChild>
              <Link href="/dashboard">Ingresar al Sistema →</Link>
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              ¿No tienes acceso?{" "}
              <Link href="/register" className="text-blue-600 hover:text-blue-700 font-medium">
                Solicita tu cuenta →
              </Link>
            </p>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">¿Necesitas ayuda? Contacta soporte</p>
            <div className="flex items-center justify-center mt-2 text-xs text-gray-400">
              <Shield className="h-3 w-3 mr-1" />
              Conexión segura y encriptada
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
