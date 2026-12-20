class Settings::PharmaciesController < ApplicationController
  include SettingsAccess

  require_feature :medication_administration

  expose :pharmacy

  strong_params :pharmacy, permit: [:name, :phone, :fax, :address, :notes]

  # @route POST /settings/pharmacies (settings_pharmacies)
  def create
    pharmacy.assign_attributes(pharmacy_params)
    save_and_redirect
  end

  # @route PATCH /settings/pharmacies/:id (settings_pharmacy)
  # @route PUT /settings/pharmacies/:id (settings_pharmacy)
  def update
    pharmacy.assign_attributes(pharmacy_params)
    save_and_redirect
  end

  # @route DELETE /settings/pharmacies/:id (settings_pharmacy)
  def destroy
    pharmacy.destroy!
    redirect_to settings_medications_path
  end

  private

  def save_and_redirect
    if pharmacy.save
      redirect_to settings_medications_path
    else
      redirect_to settings_medications_path, inertia: { errors: pharmacy.errors }
    end
  end
end
