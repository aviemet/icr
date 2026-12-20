class AddAllowsShiftNotesToServiceTypes < ActiveRecord::Migration[8.1]
  EXCLUDED_SLUGS = %w[vacation sick holiday no-service natural-support].freeze

  def up
    add_column :service_types, :allows_shift_notes, :boolean, null: false, default: false

    execute <<~SQL.squish
      UPDATE service_types
      SET allows_shift_notes = TRUE
      WHERE slug NOT IN (#{EXCLUDED_SLUGS.map { |slug| connection.quote(slug) }.join(', ')})
    SQL
  end

  def down
    remove_column :service_types, :allows_shift_notes
  end
end
