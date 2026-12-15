class Settings::Company::SquareLogosController < ApplicationController
  include SettingsAccess
  include CompanyLogoActions

  # @route POST /settings/company/square_logo (settings_company_square_logo)
  def create
    super
  end

  # @route DELETE /settings/company/square_logo (settings_company_square_logo)
  def destroy
    super
  end

  private

  def logo_param
    :square_logo
  end

  def logo_attach_method
    :attach_square_logo
  end

  def logo_attachment
    :square_logo
  end
end
