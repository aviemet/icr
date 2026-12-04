# frozen_string_literal: true

module Alerts
  Alert = Struct.new(:key, :severity, :message, :href, keyword_init: true)
end
