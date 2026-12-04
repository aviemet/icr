class Settings::Company::SquareLogosController < ApplicationController
  include SettingsAccess
  # @route POST /settings/company/square_logo (settings_company_square_logo)
  def create
    authorize company, :update?

    if params[:square_logo].present?
      company.attach_square_logo(params[:square_logo])
    end

    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  # @route DELETE /settings/company/square_logo (settings_company_square_logo)
  def destroy
    authorize company, :update?
    company.square_logo.purge if company.square_logo.attached?
    redirect_to settings_company_path, success: t("settings.notices.updated")
  end

  private

  def company
    @company ||= Company.instance
  end
end
