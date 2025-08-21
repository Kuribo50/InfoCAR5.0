"use client"

import type * as React from "react"
import {
  Home,
  Newspaper,
  Calendar,
  Users,
  FileText,
  Phone,
  Settings,
  Activity,
  BarChart3,
  ChevronDown,
} from "lucide-react"
import Image from "next/image"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Noticias",
      url: "/news",
      icon: Newspaper,
      badge: "3",
      items: [
        {
          title: "Ver Noticias",
          url: "/news",
        },
        {
          title: "Crear Noticia",
          url: "/news/new",
        },
        {
          title: "Mis Publicaciones",
          url: "/news/my-posts",
        },
      ],
    },
    {
      title: "Eventos",
      url: "/events",
      icon: Calendar,
      badge: "12",
      items: [
        {
          title: "Calendario",
          url: "/events",
        },
        {
          title: "Crear Evento",
          url: "/events/create",
        },
        {
          title: "Mis Eventos",
          url: "/events/my-events",
        },
      ],
    },
    {
      title: "Programas",
      url: "/programs",
      icon: FileText,
      items: [
        {
          title: "Ver Programas",
          url: "/programs",
        },
        {
          title: "Crear Programa",
          url: "/programs/create",
        },
        {
          title: "Mis Programas",
          url: "/programs/my-programs",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Directorio",
      url: "/directory",
      icon: Users,
    },
    {
      title: "Anexos",
      url: "/contacts",
      icon: Phone,
    },
    {
      title: "Reportes",
      url: "/reports",
      icon: BarChart3,
    },
    {
      title: "Actividad",
      url: "/activity",
      icon: Activity,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/dashboard" className="flex items-center gap-3">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Image
                    src={isCollapsed ? "/images/infocar-logo-icon.png" : "/images/infocar-logo-full.png"}
                    alt="InfoCAR"
                    width={isCollapsed ? 32 : 120}
                    height={isCollapsed ? 32 : 40}
                    className={`transition-all duration-300 ${isCollapsed ? "size-8" : "h-10 w-auto"}`}
                  />
                </div>
                {!isCollapsed && (
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Portal InfoCAR</span>
                    <span className="truncate text-xs text-gray-500">CESFAM Digital</span>
                  </div>
                )}
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Principal</SidebarGroupLabel>
          <SidebarMenu>
            {data.navMain.map((item) => (
              <Collapsible key={item.title} asChild defaultOpen={item.isActive}>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                      {item.badge && <Badge className="ml-auto bg-blue-600 text-white">{item.badge}</Badge>}
                    </a>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                          <item.icon />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild>
                                <a href={subItem.url}>
                                  <span>{subItem.title}</span>
                                </a>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </>
                  ) : null}
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Herramientas</SidebarGroupLabel>
          <SidebarMenu>
            {data.navSecondary.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild tooltip={item.title}>
                  <a href={item.url}>
                    <item.icon />
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Configuración">
              <a href="/settings">
                <Settings />
                <span>Configuración</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
