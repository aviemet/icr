# frozen_string_literal: true

module SettingsAccess
  extend ActiveSupport::Concern

  included do
    before_action :authorize_settings_access
  end

  private

  def authorize_settings_access
    authorize Setting, :index?
  end
end
