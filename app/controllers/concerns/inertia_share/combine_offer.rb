require "active_support/concern"

module InertiaShare::CombineOffer
  extend ActiveSupport::Concern

  included do
    inertia_share combine_offer: -> { session.delete(:combine_offer) }
  end
end
