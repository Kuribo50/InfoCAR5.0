"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Gift, Cake } from "lucide-react"
import { format, isToday, isTomorrow, addDays } from "date-fns"
import { es } from "date-fns/locale"

interface User {
  id: string
  name: string
  birth_date: string
  job_title: string
  avatar_url?: string
}

interface BirthdayWidgetProps {
  users: User[]
}

export function BirthdayWidget({ users }: BirthdayWidgetProps) {
  const today = new Date()
  const nextWeek = addDays(today, 7)

  const upcomingBirthdays = users
    .filter((user) => {
      const birthDate = new Date(user.birth_date)
      const thisYearBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate())

      return thisYearBirthday >= today && thisYearBirthday <= nextWeek
    })
    .sort((a, b) => {
      const aDate = new Date(today.getFullYear(), new Date(a.birth_date).getMonth(), new Date(a.birth_date).getDate())
      const bDate = new Date(today.getFullYear(), new Date(b.birth_date).getMonth(), new Date(b.birth_date).getDate())
      return aDate.getTime() - bDate.getTime()
    })

  const getAge = (birthDate: string) => {
    const birth = new Date(birthDate)
    const age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1
    }
    return age
  }

  const getBirthdayLabel = (birthDate: string) => {
    const birth = new Date(birthDate)
    const thisYearBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate())

    if (isToday(thisYearBirthday)) return "Hoy"
    if (isTomorrow(thisYearBirthday)) return "Mañana"
    return format(thisYearBirthday, "dd MMM", { locale: es })
  }

  if (upcomingBirthdays.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center">
            <Gift className="h-5 w-5 mr-2 text-pink-600" />
            Próximos Cumpleaños
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-gray-500">
            <Gift className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No hay cumpleaños próximos</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center">
          <Gift className="h-5 w-5 mr-2 text-pink-600" />
          Próximos Cumpleaños
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcomingBirthdays.map((user) => {
          const isUserBirthdayToday = isToday(
            new Date(today.getFullYear(), new Date(user.birth_date).getMonth(), new Date(user.birth_date).getDate()),
          )

          return (
            <div
              key={user.id}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                isUserBirthdayToday ? "bg-pink-50 border border-pink-200" : "hover:bg-gray-50"
              }`}
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.avatar_url || "/placeholder.svg?height=40&width=40"} />
                <AvatarFallback className="bg-pink-600 text-white">
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">{user.name}</div>
                <div className="text-sm text-gray-600 truncate">{user.job_title}</div>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge
                    variant={isUserBirthdayToday ? "default" : "secondary"}
                    className={isUserBirthdayToday ? "bg-pink-600" : ""}
                  >
                    {getBirthdayLabel(user.birth_date)}
                  </Badge>
                  <span className="text-xs text-gray-500">{getAge(user.birth_date) + 1} años</span>
                </div>
              </div>
              {isUserBirthdayToday && <Cake className="h-5 w-5 text-pink-600" />}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
