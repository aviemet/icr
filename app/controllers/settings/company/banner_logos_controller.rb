class Settings::Company::BannerLogosController < ApplicationController
  include SettingsAccess
  # @route POST /settings/company/banner_logo (settings_company_banner_logo)
  def create
    authorize company, :update?

    if params[:banner_logo].present?
      company.attach_banner_logo(params[:banner_logo])
    end

    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  # @route DELETE /settings/company/banner_logo (settings_company_banner_logo)
  def destroy
    authorize company, :update?
    company.banner_logo.purge if company.banner_logo.attached?
    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  private

  def company
    @company ||= Company.instance
  end
end
