# frozen_string_literal: true

class Settings::LandingsController < ApplicationController
  # @route GET /settings (settings)
  def show
    if policy(Setting).index?
      redirect_to settings_general_path
    else
      redirect_to settings_user_appearance_path
    end
  end
end
