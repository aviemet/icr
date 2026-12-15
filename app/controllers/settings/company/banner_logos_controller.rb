class Settings::Company::BannerLogosController < ApplicationController
  include SettingsAccess
  include CompanyLogoActions

  # @route POST /settings/company/banner_logo (settings_company_banner_logo)
  def create
    super
  end

  # @route DELETE /settings/company/banner_logo (settings_company_banner_logo)
  def destroy
    super
  end

  private

  def logo_param
    :banner_logo
  end

  def logo_attach_method
    :attach_banner_logo
  end

  def logo_attachment
    :banner_logo
  end
end
