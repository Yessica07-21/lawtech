/**
 * Componente de ejemplo que muestra el nuevo branding de Lawtech
 *
 * Este archivo sirve como referencia visual de:
 * - Paleta de colores
 * - Gradientes
 * - Botones con diferentes variantes
 * - Cards con efectos
 * - Tipografía
 *
 * Ubicación: /components/examples/BrandingShowcase.tsx
 */

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Sparkles,
  Zap,
  Heart,
  Star,
  Palette,
  Type,
  Eye,
} from "lucide-react";

export function BrandingShowcase() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <section className="text-center space-y-4">
          <h1 className="text-5xl font-bold text-gradient-brand">
            Lawtech Branding
          </h1>
          <p className="text-xl text-muted-foreground">
            Sistema de diseño moderno, digital y amigable
          </p>
        </section>

        {/* Paleta de Colores */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <Palette className="size-8 text-primary" />
            Paleta de Colores
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Primary */}
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-24 rounded-xl bg-primary mb-4" />
                <p className="font-semibold">Primary</p>
                <p className="text-sm text-muted-foreground">#3B82F6</p>
              </CardContent>
            </Card>

            {/* Secondary */}
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-24 rounded-xl bg-[#6366F1] mb-4" />
                <p className="font-semibold">Secondary</p>
                <p className="text-sm text-muted-foreground">#6366F1</p>
              </CardContent>
            </Card>

            {/* Accent */}
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-24 rounded-xl bg-[#60A5FA] mb-4" />
                <p className="font-semibold">Accent</p>
                <p className="text-sm text-muted-foreground">#60A5FA</p>
              </CardContent>
            </Card>

            {/* Dark */}
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-24 rounded-xl bg-[#4338CA] mb-4" />
                <p className="font-semibold">Dark</p>
                <p className="text-sm text-muted-foreground">#4338CA</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Gradientes */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <Sparkles className="size-8 text-primary" />
            Gradientes
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Gradiente Principal */}
            <Card className="overflow-hidden">
              <div className="h-32 bg-gradient-brand" />
              <CardContent className="p-6">
                <p className="font-semibold mb-2">Diagonal</p>
                <code className="text-xs text-muted-foreground">
                  .bg-gradient-brand
                </code>
              </CardContent>
            </Card>

            {/* Gradiente Horizontal */}
            <Card className="overflow-hidden">
              <div className="h-32 bg-gradient-brand-horizontal" />
              <CardContent className="p-6">
                <p className="font-semibold mb-2">Horizontal</p>
                <code className="text-xs text-muted-foreground">
                  .bg-gradient-brand-horizontal
                </code>
              </CardContent>
            </Card>

            {/* Gradiente Sutil */}
            <Card className="overflow-hidden">
              <div className="h-32 bg-gradient-brand-subtle" />
              <CardContent className="p-6">
                <p className="font-semibold mb-2">Sutil</p>
                <code className="text-xs text-muted-foreground">
                  .bg-gradient-brand-subtle
                </code>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Botones */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <Zap className="size-8 text-primary" />
            Botones
          </h2>

          <Card>
            <CardHeader>
              <CardTitle>Variantes de Botones</CardTitle>
              <CardDescription>
                Diferentes estilos para diferentes contextos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Default y Gradient */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Principales
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button>Default</Button>
                  <Button variant="gradient">
                    <Sparkles className="size-4" />
                    Gradient (Nuevo)
                  </Button>
                </div>
              </div>

              {/* Outline */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Outline
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline">Outline</Button>
                  <div className="bg-gradient-brand p-4 rounded-xl">
                    <Button variant="outline-white">
                      Outline White (Nuevo)
                    </Button>
                  </div>
                </div>
              </div>

              {/* Otros */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Otros estilos
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="link">Link</Button>
                </div>
              </div>

              {/* Tamaños */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Tamaños
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="gradient" size="sm">
                    Small
                  </Button>
                  <Button variant="gradient" size="default">
                    Default
                  </Button>
                  <Button variant="gradient" size="lg">
                    Large
                  </Button>
                </div>
              </div>

              {/* Iconos */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Con iconos
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="gradient" size="icon-sm">
                    <Star />
                  </Button>
                  <Button variant="gradient" size="icon">
                    <Heart />
                  </Button>
                  <Button variant="gradient" size="icon-lg">
                    <Sparkles />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Cards */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <Eye className="size-8 text-primary" />
            Cards y Efectos
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Card Normal */}
            <Card>
              <CardHeader>
                <CardTitle>Card Normal</CardTitle>
                <CardDescription>
                  Card estándar con hover
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Bordes redondeados (rounded-2xl) y sombra suave
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm">
                  Ver más
                </Button>
              </CardFooter>
            </Card>

            {/* Card con Glass */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-gradient-brand">
                  Glass Card
                </CardTitle>
                <CardDescription>
                  Con efecto glassmorphism
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Fondo translúcido con blur y borde sutil
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="gradient" size="sm">
                  <Sparkles className="size-3" />
                  Explorar
                </Button>
              </CardFooter>
            </Card>

            {/* Card con Gradiente */}
            <Card className="bg-gradient-brand text-white border-0">
              <CardHeader>
                <CardTitle>Card Gradiente</CardTitle>
                <CardDescription className="text-white/90">
                  Fondo con gradiente de marca
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/80">
                  Perfecto para destacar CTAs y features principales
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline-white" size="sm">
                  Comenzar
                </Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* Tipografía */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <Type className="size-8 text-primary" />
            Tipografía - Poppins
          </h2>

          <Card>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <h1 className="text-5xl font-bold">
                  Heading 1 - Bold
                </h1>
                <p className="text-sm text-muted-foreground">
                  text-5xl font-bold
                </p>
              </div>

              <div className="space-y-2">
                <h2 className="text-4xl font-semibold">
                  Heading 2 - Semibold
                </h2>
                <p className="text-sm text-muted-foreground">
                  text-4xl font-semibold
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-3xl font-semibold">
                  Heading 3 - Semibold
                </h3>
                <p className="text-sm text-muted-foreground">
                  text-3xl font-semibold
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xl font-medium">
                  Large text - Medium
                </p>
                <p className="text-sm text-muted-foreground">
                  text-xl font-medium
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-base">
                  Body text - Regular. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                </p>
                <p className="text-sm text-muted-foreground">
                  text-base (default)
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-light">
                  Small text - Light. Información secundaria y subtítulos.
                </p>
                <p className="text-sm text-muted-foreground">
                  text-sm font-light
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-2xl font-bold text-gradient-brand">
                  Texto con gradiente
                </p>
                <p className="text-sm text-muted-foreground">
                  text-gradient-brand
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CTA Section Example */}
        <section className="space-y-6">
          <h2 className="text-3xl font-semibold">
            Ejemplo: Hero Section
          </h2>

          <Card className="bg-gradient-brand text-white border-0 overflow-hidden">
            <CardContent className="p-12 text-center space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold">
                  Transforma tu práctica legal
                </h1>
                <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
                  Con inteligencia artificial y automatización inteligente
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <Button variant="outline-white" size="lg">
                  <Sparkles className="size-5" />
                  Comenzar ahora
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-white hover:bg-white/20"
                >
                  Conocer más
                </Button>
              </div>

              <div className="flex justify-center gap-8 pt-8">
                <div className="text-center">
                  <p className="text-4xl font-bold">10k+</p>
                  <p className="text-white/80">Casos procesados</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold">99%</p>
                  <p className="text-white/80">Precisión</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold">24/7</p>
                  <p className="text-white/80">Disponibilidad</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <section className="text-center py-8 text-muted-foreground">
          <p>
            Sistema de diseño Lawtech v1.0 • Ver{" "}
            <code className="text-primary">BRANDING_GUIDE.md</code> para más
            información
          </p>
        </section>
      </div>
    </div>
  );
}

export default BrandingShowcase;
