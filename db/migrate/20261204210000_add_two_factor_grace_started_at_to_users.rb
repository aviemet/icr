# frozen_string_literal: true

class AddTwoFactorGraceStartedAtToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :two_factor_grace_started_at, :datetime
  end
end
