"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, Mail, Phone, Building, User, CalendarPlus, Users } from "lucide-react"
import { CustomerDialog } from "@/components/customer-dialog"
import { Badge } from "@/components/ui/badge"

interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  position: string | null
  status: string | null
  tags: string[] | null
  created_at: string
}

interface CustomersTabProps {
  userId: string
  onCreateFollowup?: (customerId: string) => void
}

export function CustomersTab({ userId, onCreateFollowup }: CustomersTabProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          customer.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          customer.company?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredCustomers(filtered)
    } else {
      setFilteredCustomers(customers)
    }
  }, [searchQuery, customers])

  const fetchCustomers = async () => {
    const { data } = await supabase
      .from("customers")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (data) {
      setCustomers(data)
      setFilteredCustomers(data)
    }
  }

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsDialogOpen(true)
  }

  const handleNew = () => {
    setSelectedCustomer(null)
    setIsDialogOpen(true)
  }

  const handleCreateFollowup = (e: React.MouseEvent, customerId: string) => {
    e.stopPropagation()
    onCreateFollowup?.(customerId)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-balance leading-tight">Customers</h1>
          <p className="text-lg text-muted-foreground">Manage your customer relationships</p>
        </div>
        <Button size="lg" className="h-11 px-6" onClick={handleNew}>
          <Plus className="w-5 h-5 mr-2" />
          New Customer
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search customers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 text-base"
        />
      </div>

      {filteredCustomers.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <CardTitle className="text-2xl">No customers found</CardTitle>
            <CardDescription className="text-base">
              {searchQuery ? "Try a different search term" : "Add your first customer to get started"}
            </CardDescription>
          </CardHeader>
          {!searchQuery && (
            <CardContent className="text-center pb-8">
              <Button size="lg" onClick={handleNew}>
                <Plus className="w-5 h-5 mr-2" />
                Add Customer
              </Button>
            </CardContent>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card
              key={customer.id}
              className="group hover:shadow-lg transition-all duration-200 hover:border-primary/50 cursor-pointer"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0" onClick={() => handleEdit(customer)}>
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                      <User className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{customer.name}</CardTitle>
                      {customer.position && (
                        <p className="text-sm text-muted-foreground truncate mt-0.5">{customer.position}</p>
                      )}
                    </div>
                  </div>
                  {customer.status && (
                    <Badge variant={customer.status === "active" ? "default" : "secondary"} className="flex-shrink-0">
                      {customer.status}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2.5">
                  {customer.company && (
                    <div className="flex items-center gap-3 text-sm">
                      <Building className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-foreground/80 truncate">{customer.company}</span>
                    </div>
                  )}
                  {customer.email && (
                    <div className="flex items-center gap-3 text-sm">
                      <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-foreground/80 truncate">{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-foreground/80">{customer.phone}</span>
                    </div>
                  )}
                </div>

                {customer.tags && customer.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/50">
                    {customer.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs px-2 py-0.5">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full h-10 mt-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors bg-transparent"
                  onClick={(e) => handleCreateFollowup(e, customer.id)}
                >
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  Create Follow-up
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CustomerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        userId={userId}
        customer={selectedCustomer}
        onSuccess={fetchCustomers}
      />
    </div>
  )
}
