# 🎨 Guía de Branding Insighty

Esta guía documenta la implementación del branding de Insighty en el frontend, incluyendo colores, tipografía, componentes y estilos visuales.

---

## 🎨 Paleta de Colores

### Colores Primarios

| Color | Hex | OKLCH | Uso |
|-------|-----|-------|-----|
| **Rosa-Púrpura Brillante** | `#DB2CF6` | `oklch(0.65 0.29 310)` | Color principal de marca, botones primarios, acentos |
| **Morado Vibrante** | `#A526FF` | `oklch(0.55 0.30 285)` | Gradientes, acentos secundarios |
| **Blanco** | `#FFFFFF` | `oklch(1 0 0)` | Texto sobre fondos oscuros, backgrounds claros |
| **Gris-Negro Profundo** | `#0D0D14` | `oklch(0.08 0.01 270)` | Fondo principal en dark mode |

### Colores Secundarios

| Color | Hex | OKLCH | Uso |
|-------|-----|-------|-----|
| **Rosa Acento Suave** | `#FF60C0` | `oklch(0.70 0.24 340)` | Highlights, hover states |
| **Morado Oscuro** | `#7326C9` | `oklch(0.45 0.25 285)` | Estados hover, botones oscuros |

### Colores Neutros

| Color | Hex | OKLCH | Uso |
|-------|-----|-------|-----|
| **Gris Claro** | `#D8D8E3` | `oklch(0.87 0.01 280)` | Bordes, divisores |
| **Gris Texto Secundario** | `#595A67` | `oklch(0.40 0.02 270)` | Texto secundario, placeholders |
| **Fondo Oscuro** | `#111118` | `oklch(0.10 0.01 270)` | Cards en dark mode |

---

## 🔤 Tipografía

### Fuente Principal: Poppins

La fuente **Poppins** se usa en todo el sitio para mantener un look moderno, limpio y redondeado.

```tsx
// Pesos disponibles
300 - Light
400 - Regular
500 - Medium
600 - Semibold
700 - Bold
800 - Extrabold
```

### Uso de Tipografía

```tsx
// Títulos principales
<h1 className="text-4xl font-bold">Título Principal</h1>

// Títulos secundarios
<h2 className="text-2xl font-semibold">Subtítulo</h2>

// Texto regular
<p className="text-base font-normal">Contenido regular</p>

// Texto secundario
<span className="text-sm text-muted-foreground font-light">Info secundaria</span>
```

---

## 🎨 Gradientes de Marca

### Clases CSS Personalizadas

#### 1. Gradiente Principal (Diagonal)
```tsx
<div className="bg-gradient-brand">
  // Gradiente de #DB2CF6 a #A526FF (135deg)
</div>
```

#### 2. Gradiente Horizontal
```tsx
<div className="bg-gradient-brand-horizontal">
  // Gradiente horizontal de izquierda a derecha
</div>
```

#### 3. Gradiente Sutil
```tsx
<div className="bg-gradient-brand-subtle">
  // Gradiente con 10% de opacidad para fondos sutiles
</div>
```

#### 4. Texto con Gradiente
```tsx
<h1 className="text-gradient-brand">
  Texto con gradiente rosa-púrpura
</h1>
```

#### 5. Borde con Gradiente
```tsx
<div className="border-gradient-brand p-4">
  Card con borde degradado
</div>
```

---

## ✨ Efectos Especiales

### Glow Effects (Resplandor)

```tsx
// Glow completo - para elementos destacados
<button className="glow-brand">
  Botón con glow
</button>

// Glow sutil - para hover states
<button className="hover:glow-brand-sm">
  Botón con glow al hover
</button>
```

### Glassmorphism

```tsx
<div className="glass-card rounded-2xl p-6">
  Card con efecto de cristal
</div>
```

---

## 🔘 Componente Button

### Variantes Disponibles

#### 1. Default (Primary)
```tsx
<Button>Botón Principal</Button>
```

#### 2. Gradient (Nuevo - Marca)
```tsx
<Button variant="gradient">Botón con Gradiente</Button>
```
**Uso recomendado**: CTAs principales, acciones primarias importantes

#### 3. Outline
```tsx
<Button variant="outline">Botón Outline</Button>
```

#### 4. Outline White (Nuevo)
```tsx
<Button variant="outline-white">Botón Blanco</Button>
```
**Uso recomendado**: Sobre fondos oscuros o con gradiente

#### 5. Secondary
```tsx
<Button variant="secondary">Botón Secundario</Button>
```

#### 6. Ghost
```tsx
<Button variant="ghost">Botón Ghost</Button>
```

#### 7. Destructive
```tsx
<Button variant="destructive">Eliminar</Button>
```

### Tamaños

```tsx
<Button size="sm">Pequeño</Button>
<Button size="default">Normal</Button>
<Button size="lg">Grande</Button>

{/* Botones de icono */}
<Button size="icon"><Icon /></Button>
<Button size="icon-sm"><Icon /></Button>
<Button size="icon-lg"><Icon /></Button>
```

---

## 🃏 Componente Card

### Uso Básico

```tsx
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descripción</CardDescription>
  </CardHeader>
  <CardContent>
    Contenido principal
  </CardContent>
  <CardFooter>
    <Button>Acción</Button>
  </CardFooter>
</Card>
```

### Card con Glassmorphism

```tsx
<Card className="glass-card">
  <CardHeader>
    <CardTitle className="text-gradient-brand">Título con Gradiente</CardTitle>
  </CardHeader>
  <CardContent>
    Card con efecto de cristal
  </CardContent>
</Card>
```

---

## 🎯 Border Radius (Redondeado)

El sistema usa esquinas redondeadas según el branding:

| Elemento | Border Radius | Clase Tailwind |
|----------|---------------|----------------|
| Botones | `1rem` (16px) | `rounded-2xl` |
| Cards | `1rem` (16px) | `rounded-2xl` |
| Inputs | `0.75rem` (12px) | `rounded-xl` |
| Iconos | `0.5rem` (8px) | `rounded-lg` |

### Variables CSS

```css
--radius: 1rem; /* Base */
--radius-sm: calc(var(--radius) - 4px); /* 12px */
--radius-md: calc(var(--radius) - 2px); /* 14px */
--radius-lg: var(--radius); /* 16px */
--radius-xl: calc(var(--radius) + 4px); /* 20px */
```

---

## 🌓 Dark Mode

El sistema soporta dark mode automáticamente:

### Colores en Dark Mode

- **Background**: `#0D0D14` (gris-negro profundo)
- **Cards**: `#111118` (fondo oscuro)
- **Primary**: Rosa-púrpura brillante (igual que light mode)
- **Accent**: Morado vibrante
- **Text**: Blanco

### Uso de Dark Mode

```tsx
// Los colores se adaptan automáticamente
<div className="bg-background text-foreground">
  Este div se adapta al modo oscuro
</div>

// Para estilos específicos de dark mode
<div className="bg-white dark:bg-card">
  Fondo blanco en light, card en dark
</div>
```

---

## 📐 Spacing y Layout

### Recomendaciones

```tsx
// Espaciado generoso (amplios espacios)
<div className="space-y-8 p-8">
  // Contenido con espacio amplio
</div>

// Padding en cards
<Card className="p-6 md:p-8">
  // Padding responsivo
</Card>

// Gap en flex/grid
<div className="flex gap-6">
  // Gap amplio entre elementos
</div>
```

---

## 🎨 Ejemplos de Componentes Completos

### Hero Section

```tsx
<section className="bg-gradient-brand py-24">
  <div className="container mx-auto text-center">
    <h1 className="text-5xl font-bold text-white mb-6">
      Transforma tu práctica legal
    </h1>
    <p className="text-xl text-white/90 mb-8">
      Con inteligencia artificial
    </p>
    <Button variant="outline-white" size="lg">
      Comenzar ahora
    </Button>
  </div>
</section>
```

### Feature Card

```tsx
<Card className="glass-card hover:glow-brand-sm transition-all">
  <CardHeader>
    <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center mb-4">
      <Icon className="text-white" />
    </div>
    <CardTitle className="text-gradient-brand">
      Feature Principal
    </CardTitle>
    <CardDescription>
      Descripción de la funcionalidad
    </CardDescription>
  </CardHeader>
</Card>
```

### CTA Button

```tsx
<Button
  variant="gradient"
  size="lg"
  className="hover:scale-105 transition-transform"
>
  Comenzar ahora
</Button>
```

---

## 🎯 Mejores Prácticas

### ✅ Hacer

- Usar **formas redondeadas** (rounded-2xl, rounded-xl)
- Aplicar **espacios amplios** entre elementos
- Usar **gradientes** para elementos principales
- Aplicar **efectos glow** en hover para CTAs
- Mantener **fondos oscuros** con elementos luminosos
- Usar **Poppins** para toda la tipografía

### ❌ Evitar

- Esquinas cuadradas (usar rounded mínimo)
- Saturar con muchos colores adicionales
- Usar tipografías adicionales
- Elementos muy juntos sin espaciado
- Colores planos sin gradientes en CTAs principales

---

## 🔗 Variables CSS Disponibles

```css
/* Colores de marca */
--brand-primary: oklch(0.65 0.29 310);
--brand-secondary: oklch(0.55 0.30 285);
--brand-accent: oklch(0.70 0.24 340);
--brand-dark: oklch(0.45 0.25 285);

/* Sistema de colores */
--background
--foreground
--card
--card-foreground
--primary
--primary-foreground
--secondary
--muted
--accent
--border
--input
--ring

/* Border radius */
--radius: 1rem;
```

---

## 📱 Responsive Design

```tsx
// Mobile-first approach
<div className="
  p-4 md:p-6 lg:p-8
  text-base md:text-lg lg:text-xl
  rounded-xl md:rounded-2xl
">
  Contenido responsivo
</div>
```

---

## 🎨 Mood Visual

**Keywords**: Moderno, Digital, Suave, Amigable, Transformación, Tecnología, Creatividad

**Sensación**:
- ✨ Ligereza (como alas de mariposa)
- 🔄 Transformación
- 💜 Neon soft con fondos oscuros
- 🌈 Gradientes suaves y luminosos

---

## 🚀 Uso del Sistema

### Importar estilos

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// Los estilos globales ya están importados en globals.css
```

### Aplicar branding

```tsx
// Componente con branding completo
export function BrandedComponent() {
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-gradient-brand">
          Insighty
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="gradient" size="lg">
          Acción Principal
        </Button>
      </CardContent>
    </Card>
  );
}
```

---

## 📚 Referencias

- **Paleta de colores**: Ver sección de colores arriba
- **Componentes UI**: `/components/ui/`
- **Estilos globales**: `/app/globals.css`
- **Layout principal**: `/app/layout.tsx`

---

¡Mantén la consistencia del branding en todos los componentes! 🎨✨
