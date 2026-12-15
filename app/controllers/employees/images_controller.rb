class Employees::ImagesController < Employees::BaseController
  include ImageActions

  # @route POST /employees/:employee_slug/images (employee_images)
  def create
    super
  end

  # @route DELETE /employees/:employee_slug/images/:id (employee_image)
  def destroy
    super
  end

  private

  def image_owner
    employee
  end

  def authorize_image_owner_update!
    authorize_employee_update!
  end

  def redirect_to_image_tab
    redirect_to_employee_tab("documents")
  end
end
