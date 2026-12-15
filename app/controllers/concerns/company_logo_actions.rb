module CompanyLogoActions
  extend ActiveSupport::Concern

  def create
    authorize company, :update?

    file = params[logo_param]
    company.public_send(logo_attach_method, file) if file.present?

    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  def destroy
    authorize company, :update?
    attachment = company.public_send(logo_attachment)
    attachment.purge if attachment.attached?
    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  private

  def company
    @company ||= Company.instance
  end
end
