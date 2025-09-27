const partners = [
  { name: "Hertz", logo: "/hertz-car-rental-logo.jpg" },
  { name: "Avis", logo: "/avis-car-rental-logo.jpg" },
  { name: "Budget", logo: "/budget-car-rental-logo.jpg" },
  { name: "Enterprise", logo: "/enterprise-car-rental-logo.jpg" },
  { name: "Alamo", logo: "/alamo-car-rental-logo.jpg" },
  { name: "National", logo: "/national-car-rental-logo.jpg" },
  { name: "Thrifty", logo: "/thrifty-car-rental-logo.jpg" },
  { name: "Dollar", logo: "/dollar-car-rental-logo.jpg" },
]

export function PartnersSection() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-balance">Competitive deals from top brands</h2>
          <p className="text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
            Compare prices and cars from popular rental companies to find the best deal for you
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 items-center">
          {partners.map((partner, index) => (
            <div key={index} className="flex items-center justify-center">
              <img
                src={partner.logo || "/placeholder.svg"}
                alt={`${partner.name} logo`}
                className="h-12 w-auto opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
