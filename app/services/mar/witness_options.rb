class Mar::WitnessOptions
  def self.call(exclude: nil)
    scope = Employee.actively_employed.joins(person: :user).includes(:person)
    scope = scope.where.not(id: exclude.id) if exclude
    scope.order("people.last_name", "people.first_name")
  end
end
