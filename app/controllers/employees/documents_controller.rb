class Employees::DocumentsController < Employees::BaseController
  include DocumentActions

  # @route POST /employees/:employee_slug/documents (employee_documents)
  # @route DELETE /employees/:employee_slug/documents/:id (employee_document)
  # @route POST /employees/:employee_slug/documents/:id/versions (versions_employee_document)

  private

  def documentable
    employee
  end

  def redirect_after_document_change(**)
    redirect_to_employee_tab("documents", **)
  end
end
