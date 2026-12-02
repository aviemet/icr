class Employees::IdentificationDocumentsController < Employees::BaseController
  include DocumentActions

  expose :identification, scope: -> { employee.identifications }

  # @route POST /employees/:employee_slug/identifications/:identification_id/documents (employee_identification_documents)
  # @route DELETE /employees/:employee_slug/identifications/:identification_id/documents/:id (employee_identification_document)
  # @route POST /employees/:employee_slug/identifications/:identification_id/documents/:id/versions (versions_employee_identification_document)

  private

  def documentable
    identification
  end

  def redirect_after_document_change(**)
    redirect_to_employee_tab("credentials", **)
  end
end
