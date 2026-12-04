class OnCall::EligibleEmployeeSerializer < BaseSerializer
  attributes(
    id: { type: :string },
  )

  type :string
  def name
    @object.person.name
  end

  type :string, optional: true
  delegate :color, to: :@object
end
