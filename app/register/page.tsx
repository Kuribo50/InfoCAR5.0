"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, UserPlus, CheckCircle, AlertCircle } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    rut: "",
    name: "",
    email: "",
    birthDate: "",
    jobTitle: "",
    functions: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const formatRUT = (value: string) => {
    const cleaned = value.replace(/[^0-9kK]/g, "")
    if (cleaned.length <= 1) return cleaned
    const body = cleaned.slice(0, -1)
    const dv = cleaned.slice(-1)
    const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    return `${formattedBody}-${dv}`
  }

  const validateRUT = (rut: string) => {
    const cleanRut = rut.replace(/[^0-9kK]/g, "")
    if (cleanRut.length < 8) return false

    const body = cleanRut.slice(0, -1)
    const dv = cleanRut.slice(-1).toLowerCase()

    let sum = 0
    let multiplier = 2

    for (let i = body.length - 1; i >= 0; i--) {
      sum += Number.parseInt(body[i]) * multiplier
      multiplier = multiplier === 7 ? 2 : multiplier + 1
    }

    const remainder = sum % 11
    const calculatedDv = remainder < 2 ? remainder.toString() : remainder === 10 ? "k" : (11 - remainder).toString()

    return dv === calculatedDv
  }

  const handleRutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatRUT(e.target.value)
    setFormData((prev) => ({ ...prev, rut: formatted }))
    if (errors.rut) {
      setErrors((prev) => ({ ...prev, rut: "" }))
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.rut.trim()) {
      newErrors.rut = "El RUT es obligatorio"
    } else if (!validateRUT(formData.rut)) {
      newErrors.rut = "El RUT no es válido"
    }

    if (!formData.name.trim()) newErrors.name = "El nombre es obligatorio"
    if (!formData.email.trim()) {
      newErrors.email = "El email es obligatorio"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "El email no es válido"
    }
    if (!formData.birthDate) newErrors.birthDate = "La fecha de nacimiento es obligatoria"
    if (!formData.jobTitle) newErrors.jobTitle = "El cargo es obligatorio"
    if (!formData.functions.trim()) newErrors.functions = "Las funciones son obligatorias"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)
    try {
      // Check if RUT already exists
      const { data: existingUser } = await supabase.from("users").select("id").eq("rut", formData.rut).single()

      if (existingUser) {
        setErrors({ rut: "Ya existe un usuario registrado con este RUT" })
        return
      }

      // Check if email already exists
      const { data: existingEmail } = await supabase.from("users").select("id").eq("email", formData.email).single()

      if (existingEmail) {
        setErrors({ email: "Ya existe un usuario registrado con este email" })
        return
      }

      // Insert new user
      const { data, error } = await supabase
        .from("users")
        .insert([
          {
            rut: formData.rut,
            name: formData.name,
            email: formData.email,
            birth_date: formData.birthDate,
            job_title: formData.jobTitle,
            functions: formData.functions,
            is_active: false, // Needs admin approval
            role: "user",
          },
        ])
        .select()

      if (error) throw error

      setSuccess(true)

      // Redirect after 3 seconds
      setTimeout(() => {
        router.push("/")
      }, 3000)
    } catch (error) {
      console.error("Error registering user:", error)
      setErrors({ submit: "Error al registrar usuario. Inténtalo de nuevo." })
    } finally {
      setIsLoading(false)
    }
  }

  const jobTitles = [
    "Médico",
    "Enfermero/a",
    "Matrona",
    "Kinesiólogo/a",
    "Psicólogo/a",
    "Nutricionista",
    "Administrativo",
    "Auxiliar",
    "Director/a",
    "Coordinador/a",
    "Técnico",
    "Otro",
  ]

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Registro Exitoso!</h2>
            <p className="text-gray-600 mb-4">
              Tu solicitud ha sido enviada correctamente. Un administrador revisará tu información y te contactará por
              email.
            </p>
            <p className="text-sm text-gray-500">Serás redirigido al inicio en unos segundos...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al inicio
          </Link>
        </div>

        <Card className="shadow-xl border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-6 bg-gradient-to-r from-blue-50 to-blue-100">
            <div className="mx-auto mb-4">
              <Image
                src="/images/infocar-logo-full.png"
                alt="InfoCAR Logo"
                width={200}
                height={60}
                className="h-12 w-auto"
              />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <UserPlus className="h-6 w-6 text-blue-600" />
              </div>
              Registro de Usuario
            </CardTitle>
            <CardDescription className="text-gray-600 text-lg">
              Completa tus datos para solicitar acceso al portal InfoCAR
            </CardDescription>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="rut" className="text-sm font-semibold text-gray-700">
                    RUT *
                  </Label>
                  <Input
                    id="rut"
                    type="text"
                    value={formData.rut}
                    onChange={handleRutChange}
                    placeholder="12345678-9"
                    className={`h-12 transition-all duration-200 ${
                      errors.rut ? "border-red-500 focus:border-red-500" : "focus:border-blue-500"
                    }`}
                    maxLength={12}
                    required
                  />
                  {errors.rut && (
                    <p className="text-sm text-red-500 flex items-center mt-1">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.rut}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-gray-700">
                    Nombre Completo *
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Juan Pérez González"
                    className={`h-12 transition-all duration-200 ${
                      errors.name ? "border-red-500 focus:border-red-500" : "focus:border-blue-500"
                    }`}
                    required
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500 flex items-center mt-1">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.name}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                    Correo Electrónico *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="juan.perez@cesfam.cl"
                    className={`h-12 transition-all duration-200 ${
                      errors.email ? "border-red-500 focus:border-red-500" : "focus:border-blue-500"
                    }`}
                    required
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 flex items-center mt-1">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="birthDate" className="text-sm font-semibold text-gray-700">
                    Fecha de Nacimiento *
                  </Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleInputChange("birthDate", e.target.value)}
                    className={`h-12 transition-all duration-200 ${
                      errors.birthDate ? "border-red-500 focus:border-red-500" : "focus:border-blue-500"
                    }`}
                    required
                  />
                  {errors.birthDate && (
                    <p className="text-sm text-red-500 flex items-center mt-1">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.birthDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle" className="text-sm font-semibold text-gray-700">
                  Cargo *
                </Label>
                <Select onValueChange={(value) => handleInputChange("jobTitle", value)}>
                  <SelectTrigger
                    className={`h-12 transition-all duration-200 ${
                      errors.jobTitle ? "border-red-500" : "focus:border-blue-500"
                    }`}
                  >
                    <SelectValue placeholder="Selecciona tu cargo" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTitles.map((title) => (
                      <SelectItem key={title} value={title}>
                        {title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.jobTitle && (
                  <p className="text-sm text-red-500 flex items-center mt-1">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.jobTitle}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="functions" className="text-sm font-semibold text-gray-700">
                  Funciones Principales *
                </Label>
                <Textarea
                  id="functions"
                  value={formData.functions}
                  onChange={(e) => handleInputChange("functions", e.target.value)}
                  placeholder="Describe brevemente tus principales funciones en el CESFAM..."
                  className={`min-h-[120px] transition-all duration-200 ${
                    errors.functions ? "border-red-500 focus:border-red-500" : "focus:border-blue-500"
                  }`}
                  required
                />
                {errors.functions && (
                  <p className="text-sm text-red-500 flex items-center mt-1">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.functions}
                  </p>
                )}
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 leading-relaxed">
                  <strong>Importante:</strong> Tu solicitud será revisada por el administrador del sistema. Recibirás
                  una confirmación por correo electrónico una vez que tu cuenta sea aprobada y activada.
                </p>
              </div>

              {errors.submit && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.submit}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-12 bg-transparent hover:bg-gray-50 transition-colors duration-200"
                  asChild
                >
                  <Link href="/">Cancelar</Link>
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-300"
                  disabled={isLoading}
                >
                  {isLoading ? "Enviando..." : "Enviar Solicitud"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
