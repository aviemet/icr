require "active_support/concern"
require_relative "../../../lib/locales"

module Localization
  extend ActiveSupport::Concern

  included do
    around_action :apply_locale
    around_action :apply_user_time_zone, if: :current_user
  end

  private

  def apply_locale(&)
    locale = params[:locale].to_s.strip.to_sym
    locale = I18n.default_locale unless I18n.available_locales.include?(locale)
    I18n.with_locale(locale, &)
  end

  def apply_user_time_zone(&)
    Time.use_zone(current_user.time_zone, &)
  end
end
