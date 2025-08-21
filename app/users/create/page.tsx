"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Upload, User, UserPlus, X, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { Switch } from "@/components/ui/switch"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function CreateUserPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    rut: "",
    name: "",
    email: "",
    birth_date: "",
    job_title: "",
    functions: "",
    role: "user",
    is_active: true,
  })
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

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

  const roles = [
    { value: "user", label: "Usuario", description: "Acceso básico al portal" },
    { value: "admin", label: "Administrador", description: "Acceso completo y gestión" },
    { value: "editor", label: "Editor", description: "Puede crear y editar contenido" },
  ]

  const formatRUT = (value: string) => {
    const cleaned = value.replace(/[^0-9kK]/g, "")
    if (cleaned.length <= 1) return cleaned
    const body = cleaned.slice(0, -1)
    const dv = cleaned.slice(-1)
    const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    return `${formattedBody}-${dv}`
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    if (field === "rut") {
      value = formatRUT(value as string)
    }
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, avatar: "La imagen no puede superar los 2MB" }))
        return
      }
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setAvatarPreview(e.target?.result as string)
      reader.readAsDataURL(file)
      setErrors((prev) => ({ ...prev, avatar: "" }))
    }
  }

  const removeAvatar = () => {
    setAvatarFile(null)
    setAvatarPreview(null)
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
    if (!formData.birth_date) newErrors.birth_date = "La fecha de nacimiento es obligatoria"
    if (!formData.job_title) newErrors.job_title = "El cargo es obligatorio"
    if (!formData.functions.trim()) newErrors.functions = "Las funciones son obligatorias"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const uploadAvatar = async (file: File) => {
    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `avatars/${fileName}`

    const { data, error } = await supabase.storage.from("user-avatars").upload(filePath, file)

    if (error) throw error

    const {
      data: { publicUrl },
    } = supabase.storage.from("user-avatars").getPublicUrl(filePath)

    return publicUrl
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    setSuccess(false)

    try {
      let avatarUrl = null

      // Upload avatar if exists
      if (avatarFile) {
        avatarUrl = await uploadAvatar(avatarFile)
      }

      // Check if RUT already exists
      const { data: existingUser } = await supabase.from("users").select("id").eq("rut", formData.rut).single()

      if (existingUser) {
        setErrors({ rut: "Ya existe un usuario con este RUT" })
        return
      }

      // Check if email already exists
      const { data: existingEmail } = await supabase.from("users").select("id").eq("email", formData.email).single()

      if (existingEmail) {
        setErrors({ email: "Ya existe un usuario con este email" })
        return
      }

      const userData = {
        ...formData,
        avatar_url: avatarUrl,
      }

      const { data, error } = await supabase.from("users").insert([userData]).select()

      if (error) throw error

      setSuccess(true)

      // Reset form
      setFormData({
        rut: "",
        name: "",
        email: "",
        birth_date: "",
        job_title: "",
        functions: "",
        role: "user",
        is_active: true,
      })
      setAvatarFile(null)
      setAvatarPreview(null)

      // Redirect after success
      setTimeout(() => {
        router.push("/users")
      }, 2000)
    } catch (error) {
      console.error("Error creating user:", error)
      setErrors({ submit: "Error al crear el usuario. Inténtalo de nuevo." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/users" className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Usuarios
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Crear Nuevo Usuario</h1>
          <p className="text-gray-600 mt-2">Registra un nuevo funcionario en el sistema InfoCAR</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">Usuario creado exitosamente. Redirigiendo...</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2 text-blue-600" />
                  Información Personal
                </CardTitle>
                <CardDescription>Datos básicos del funcionario</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rut">RUT *</Label>
                    <Input
                      id="rut"
                      value={formData.rut}
                      onChange={(e) => handleInputChange("rut", e.target.value)}
                      placeholder="12345678-9"
                      maxLength={12}
                      className={errors.rut ? "border-red-500" : ""}
                    />
                    {errors.rut && <p className="text-sm text-red-500 mt-1">{errors.rut}</p>}
                  </div>

                  <div>
                    <Label htmlFor="name">Nombre Completo *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      placeholder="Juan Pérez González"
                      className={errors.name ? "border-red-500" : ""}
                    />
                    {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Correo Electrónico *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="juan.perez@cesfam.cl"
                      className={errors.email ? "border-red-500" : ""}
                    />
                    {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <Label htmlFor="birth_date">Fecha de Nacimiento *</Label>
                    <Input
                      id="birth_date"
                      type="date"
                      value={formData.birth_date}
                      onChange={(e) => handleInputChange("birth_date", e.target.value)}
                      className={errors.birth_date ? "border-red-500" : ""}
                    />
                    {errors.birth_date && <p className="text-sm text-red-500 mt-1">{errors.birth_date}</p>}
                  </div>
                </div>

                <div>
                  <Label htmlFor="job_title">Cargo *</Label>
                  <Select onValueChange={(value) => handleInputChange("job_title", value)}>
                    <SelectTrigger className={errors.job_title ? "border-red-500" : ""}>
                      <SelectValue placeholder="Selecciona el cargo" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobTitles.map((title) => (
                        <SelectItem key={title} value={title}>
                          {title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.job_title && <p className="text-sm text-red-500 mt-1">{errors.job_title}</p>}
                </div>

                <div>
                  <Label htmlFor="functions">Funciones Principales *</Label>
                  <Textarea
                    id="functions"
                    value={formData.functions}
                    onChange={(e) => handleInputChange("functions", e.target.value)}
                    placeholder="Describe las principales funciones del cargo..."
                    className={`min-h-[100px] ${errors.functions ? "border-red-500" : ""}`}
                  />
                  {errors.functions && <p className="text-sm text-red-500 mt-1">{errors.functions}</p>}
                </div>
              </CardContent>
            </Card>

            {/* System Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Configuración del Sistema</CardTitle>
                <CardDescription>Permisos y configuración de acceso</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="role">Rol del Usuario</Label>
                  <Select onValueChange={(value) => handleInputChange("role", value)} defaultValue="user">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          <div>
                            <div className="font-medium">{role.label}</div>
                            <div className="text-xs text-gray-500">{role.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="is_active">Usuario Activo</Label>
                    <p className="text-xs text-gray-500">El usuario puede acceder al sistema</p>
                  </div>
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => handleInputChange("is_active", checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Avatar Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Foto de Perfil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center space-y-4">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={avatarPreview || "/placeholder.svg?height=96&width=96"} />
                    <AvatarFallback className="bg-blue-600 text-white text-xl">
                      {formData.name
                        ? formData.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                        : "US"}
                    </AvatarFallback>
                  </Avatar>

                  {avatarPreview ? (
                    <div className="flex space-x-2">
                      <Label htmlFor="avatar-upload">
                        <Button variant="outline" size="sm" asChild>
                          <span className="cursor-pointer">
                            <Upload className="h-4 w-4 mr-2" />
                            Cambiar
                          </span>
                        </Button>
                      </Label>
                      <Button variant="outline" size="sm" onClick={removeAvatar}>
                        <X className="h-4 w-4 mr-2" />
                        Quitar
                      </Button>
                    </div>
                  ) : (
                    <Label htmlFor="avatar-upload">
                      <Button variant="outline" size="sm" asChild>
                        <span className="cursor-pointer">
                          <Upload className="h-4 w-4 mr-2" />
                          Subir Foto
                        </span>
                      </Button>
                    </Label>
                  )}

                  <Input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />

                  <p className="text-xs text-gray-500 text-center">JPG, PNG hasta 2MB</p>

                  {errors.avatar && <p className="text-sm text-red-500">{errors.avatar}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Vista Previa</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={avatarPreview || "/placeholder.svg?height=40&width=40"} />
                      <AvatarFallback className="bg-blue-600 text-white">
                        {formData.name
                          ? formData.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                          : "US"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{formData.name || "Nombre del usuario"}</div>
                      <div className="text-sm text-gray-600 truncate">{formData.job_title || "Cargo"}</div>
                    </div>
                  </div>

                  {formData.role && (
                    <Badge variant={formData.role === "admin" ? "default" : "secondary"}>
                      {roles.find((r) => r.value === formData.role)?.label}
                    </Badge>
                  )}

                  <div className="text-xs text-gray-500">{formData.email || "email@cesfam.cl"}</div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-4 space-y-3">
                {errors.submit && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.submit}</AlertDescription>
                  </Alert>
                )}

                <Button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  {isLoading ? "Creando Usuario..." : "Crear Usuario"}
                </Button>

                <Button variant="outline" className="w-full bg-transparent" asChild>
                  <Link href="/users">Cancelar</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
