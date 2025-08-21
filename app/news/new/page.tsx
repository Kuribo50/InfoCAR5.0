"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Send, FileText, AlertCircle, Eye } from "lucide-react"
import Link from "next/link"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
// Migrado de Supabase a API interna con Prisma
import { useRouter } from "next/navigation"
import { AdvancedRichTextEditor } from "@/components/advanced-rich-text-editor"
import { SimpleImageTest } from "@/components/simple-image-test"

export default function CreateNewsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    category: "",
    featured: false,
    published: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [previewOpen, setPreviewOpen] = useState(false)

  const categories = [
    { value: "protocolos", label: "Protocolos", color: "bg-blue-100 text-blue-800" },
    { value: "capacitacion", label: "Capacitación", color: "bg-green-100 text-green-800" },
    { value: "eventos", label: "Eventos", color: "bg-purple-100 text-purple-800" },
    { value: "anuncios", label: "Anuncios", color: "bg-yellow-100 text-yellow-800" },
    { value: "investigacion", label: "Investigación", color: "bg-indigo-100 text-indigo-800" },
    { value: "salud-mental", label: "Salud Mental", color: "bg-pink-100 text-pink-800" },
    { value: "prevencion", label: "Prevención", color: "bg-orange-100 text-orange-800" },
    { value: "administracion", label: "Administración", color: "bg-gray-100 text-gray-800" },
  ]

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = "El título es obligatorio"
    if (!formData.description.trim()) newErrors.description = "La descripción es obligatoria"
    if (!formData.content.trim()) newErrors.content = "El contenido es obligatorio"
    if (!formData.category) newErrors.category = "La categoría es obligatoria"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (publish = false) => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const currentUserId = "12345678-9" // Mock user ID

      const newsData = {
        ...formData,
        published: publish,
        author_id: currentUserId,
      }

      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newsData),
      })

      if (!res.ok) throw new Error("Error creando noticia")

      router.push("/news")
    } catch (error) {
      console.error("Error creating news:", error)
      setErrors({ submit: "Error al crear la noticia. Inténtalo de nuevo." })
    } finally {
      setIsLoading(false)
    }
  }

  const selectedCategory = categories.find((cat) => cat.value === formData.category)

  // Aplicar estilos CSS para la vista previa cuando se abre el modal
  useEffect(() => {
    if (previewOpen) {
      const styleId = 'preview-styles'
      
      // Remover estilo anterior si existe
      const existingStyle = document.getElementById(styleId)
      if (existingStyle) {
        existingStyle.remove()
      }
      
      // Crear nuevo elemento de estilo
      const styleElement = document.createElement('style')
      styleElement.id = styleId
      styleElement.textContent = `
        .preview-content-wrapper {
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
        }
        
        /* Sobreescribir estilos prose para imágenes flotantes */
        .preview-content-wrapper img {
          margin: 0 !important;
          max-width: none !important;
          width: auto !important;
          height: auto !important;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        /* Clases de posicionamiento de imágenes */
        .preview-content-wrapper .float-left {
          float: left !important;
          margin-right: 1rem !important;
          margin-bottom: 0.5rem !important;
          margin-top: 0 !important;
          margin-left: 0 !important;
          clear: none !important;
        }
        
        .preview-content-wrapper .mr-4 {
          margin-right: 1rem !important;
        }
        
        .preview-content-wrapper .mb-2 {
          margin-bottom: 0.5rem !important;
        }
        
        .preview-content-wrapper .float-right {
          float: right !important;
          margin-left: 1rem !important;
          margin-bottom: 0.5rem !important;
          margin-top: 0 !important;
          margin-right: 0 !important;
          clear: none !important;
        }
        
        .preview-content-wrapper .ml-4 {
          margin-left: 1rem !important;
        }
        
        .preview-content-wrapper .mx-auto {
          display: block !important;
          margin-left: auto !important;
          margin-right: auto !important;
          margin-bottom: 1rem !important;
          float: none !important;
          clear: both !important;
        }
        
        .preview-content-wrapper .block {
          display: block !important;
        }
        
        .preview-content-wrapper .w-full {
          width: 100% !important;
          display: block !important;
          margin-bottom: 1rem !important;
          float: none !important;
          clear: both !important;
        }
        
        .preview-content-wrapper .inline-block {
          display: inline-block !important;
          vertical-align: top !important;
          float: none !important;
        }
        
        /* Estilos para encuestas */
        .preview-content-wrapper [data-type="poll"] {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 1rem;
          margin: 0.5rem 0;
          background: linear-gradient(to bottom right, #dbeafe, #e0e7ff);
          clear: both;
        }
        
        /* Clearfix para elementos flotantes */
        .preview-content-wrapper::after {
          content: "";
          display: table;
          clear: both;
        }
        
        /* Posicionamiento absoluto para imágenes arrastradas */
        .preview-content-wrapper [style*="position: absolute"] {
          position: absolute !important;
        }
        
        /* Alineación de texto preservada */
        .preview-content-wrapper [style*="text-align: center"] {
          text-align: center !important;
        }
        
        .preview-content-wrapper [style*="text-align: right"] {
          text-align: right !important;
        }
        
        .preview-content-wrapper [style*="text-align: justify"] {
          text-align: justify !important;
        }
        
        .preview-content-wrapper [style*="text-align: left"] {
          text-align: left !important;
        }
        
        /* Ensure text flows properly around floated images */
        .preview-content-wrapper p,
        .preview-content-wrapper div,
        .preview-content-wrapper span {
          overflow: visible;
          word-wrap: break-word;
        }
      `
      
      document.head.appendChild(styleElement)
      
      // Cleanup cuando se cierra el modal
      return () => {
        const styleToRemove = document.getElementById(styleId)
        if (styleToRemove) {
          styleToRemove.remove()
        }
      }
    }
  }, [previewOpen])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/news" className="inline-flex items-center text-blue-600 hover:text-blue-700">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a Noticias
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Editor de Noticias</h1>
                <p className="text-gray-600 mt-1">Crea contenido con herramientas profesionales</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Vista Previa
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Vista Previa de la Publicación</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6">
                    {/* Header de la noticia */}
                    <div className="border-b pb-4">
                      <div className="flex items-center gap-2 mb-3">
                        {selectedCategory && (
                          <Badge className={selectedCategory.color}>
                            {selectedCategory.label}
                          </Badge>
                        )}
                        {formData.featured && (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            Destacada
                          </Badge>
                        )}
                      </div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-3">
                        {formData.title || "Título de la noticia"}
                      </h1>
                      <p className="text-lg text-gray-600 mb-4">
                        {formData.description || "Descripción de la noticia"}
                      </p>
                      <div className="flex items-center text-sm text-gray-500">
                        <span>Dr. María González</span>
                        <span className="mx-2">•</span>
                        <span>{new Date().toLocaleDateString("es-ES", { 
                          year: "numeric", 
                          month: "long", 
                          day: "numeric" 
                        })}</span>
                      </div>
                    </div>
                    
                    {/* Contenido de la noticia */}
                    <div className="preview-content-wrapper">
                      {formData.content ? (
                        <div 
                          dangerouslySetInnerHTML={{ __html: formData.content }} 
                          className="prose prose-lg max-w-none"
                          style={{
                            fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
                            fontSize: '16px',
                            lineHeight: '1.6',
                            color: '#374151'
                          }}
                        />
                      ) : (
                        <p className="text-gray-500 italic">
                          El contenido aparecerá aquí cuando comiences a escribir...
                        </p>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" onClick={() => handleSubmit(false)} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                Guardar Borrador
              </Button>
              <Button
                onClick={() => handleSubmit(true)}
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                <Send className="h-4 w-4 mr-2" />
                {isLoading ? "Publicando..." : "Publicar"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Sidebar izquierdo - Información básica */}
          <div className="xl:col-span-1 space-y-6">
            {/* Basic Information */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b p-4">
                <CardTitle className="flex items-center text-sm">
                  <FileText className="h-4 w-4 mr-2 text-blue-600" />
                  Información Básica
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div>
                  <Label htmlFor="title" className="text-xs">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="Título de la noticia"
                    className={`h-9 text-sm ${errors.title ? "border-red-500" : ""}`}
                  />
                  {errors.title && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.title}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description" className="text-xs">Descripción *</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Breve descripción"
                    className={`h-9 text-xs ${errors.description ? "border-red-500" : ""}`}
                  />
                  {errors.description && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.description}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="category" className="text-xs">Categoría *</Label>
                  <Select onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger className={`h-9 text-xs ${errors.category ? "border-red-500" : ""}`}>
                      <SelectValue placeholder="Selecciona categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${category.color.split(" ")[0]}`} />
                            <span className="text-xs">{category.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.category}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Publishing Options */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-orange-100 border-b p-4">
                <CardTitle className="text-sm">Opciones de Publicación</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div>
                    <Label htmlFor="featured" className="text-xs">Destacada</Label>
                    <p className="text-[10px] text-blue-700 mt-1">Carrusel principal</p>
                  </div>
                  <Switch
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) => handleInputChange("featured", checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <div>
                    <Label htmlFor="published" className="text-xs">Publicar</Label>
                    <p className="text-[10px] text-green-700 mt-1">Visible ahora</p>
                  </div>
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => handleInputChange("published", checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b p-4">
                <CardTitle className="text-sm">Vista Previa</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2">
                  {selectedCategory && <Badge className={`${selectedCategory.color} text-[10px]`}>{selectedCategory.label}</Badge>}
                  {formData.title && <h3 className="font-bold text-gray-900 text-sm">{formData.title}</h3>}
                  {formData.description && <p className="text-xs text-gray-600">{formData.description}</p>}
                  <div className="text-[10px] text-gray-500 pt-2 border-t">
                    <span>Dr. María González • Ahora</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error Display */}
            {errors.submit && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">{errors.submit}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Editor principal - 4 columnas */}
          <div className="xl:col-span-4">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-0">
                <AdvancedRichTextEditor
                  content={formData.content}
                  onChange={(content) => handleInputChange("content", content)}
                  placeholder="Escribe el contenido de tu noticia aquí. Arrastra imágenes directamente al editor o usa los botones de la barra de herramientas..."
                />
                {errors.content && (
                  <div className="p-4 border-t bg-red-50">
                    <p className="text-sm text-red-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.content}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Test Simple de Imagen - temporal */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mt-6">
              <CardContent className="p-4">
                <SimpleImageTest />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}


