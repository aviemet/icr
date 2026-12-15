class Employees::PayRatesController < Employees::BaseController
  include NestedTabCrud

  expose :pay_rate, model: Employee::PayRate, scope: -> { employee.pay_rates }

  strong_params :pay_rate, permit: [
    :rate, :rate_cents, :rate_currency, :period, :starts_at, :ends_at, :notes,
  ]

  # @route POST /employees/:employee_slug/pay_rates (employee_pay_rates)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/pay_rates/:id (employee_pay_rate)
  # @route PUT /employees/:employee_slug/pay_rates/:id (employee_pay_rate)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/pay_rates/:id (employee_pay_rate)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    pay_rate
  end

  def nested_tab_params
    pay_rate_params
  end

  def nested_tab_path
    employee_path(employee, tab: "pay")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
