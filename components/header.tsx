import { Button } from "@/components/ui/button"
import { Car, User, Calendar } from "lucide-react"

export function Header() {
  return (
    <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <Car className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-foreground">DriveEasy</span>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a
                href="#"
                className="flex items-center space-x-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <Car className="h-4 w-4" />
                <span>Rent</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                <Calendar className="h-4 w-4" />
                <span>Manage</span>
              </a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="hidden sm:flex items-center space-x-1">
              <User className="h-4 w-4" />
              <span>Login</span>
            </Button>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Sign up
            </Button>
            <Button variant="outline" size="sm" className="hidden lg:flex items-center space-x-1 bg-transparent">
              <Calendar className="h-4 w-4" />
              <span>My Reservations</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
