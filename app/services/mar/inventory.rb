class Mar::Inventory
  class InsufficientStock < StandardError; end

  DEBIT_KINDS = %w[administered wasted returned destroyed].freeze

  def self.record!(prescription:, kind:, quantity:, performed_by:, occurred_at: Time.current, **attributes)
    new(prescription).record!(kind:, quantity:, performed_by:, occurred_at:, **attributes)
  end

  def initialize(prescription)
    @prescription = prescription
  end

  def record!(kind:, quantity:, performed_by:, occurred_at:, **attributes)
    prescription.with_lock do
      delta = signed_quantity(kind.to_s, quantity.to_d)
      balance = prescription.on_hand.to_d + delta
      raise InsufficientStock, I18n.t("medications.errors.insufficient_stock", on_hand: format_quantity(prescription.on_hand)) if balance.negative?

      prescription.mar_inventory_entries.create!(
        kind:,
        quantity: delta,
        balance_after: balance,
        performed_by:,
        occurred_at:,
        **attributes,
      )
    end
  end

  private

  attr_reader :prescription

  def signed_quantity(kind, quantity)
    DEBIT_KINDS.include?(kind) ? -quantity.abs : quantity
  end

  def format_quantity(value)
    value.to_d.to_s("F").sub(/\.0\z/, "")
  end
end
