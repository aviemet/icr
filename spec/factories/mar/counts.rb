# == Schema Information
#
# Table name: mar_counts
#
#  id            :uuid             not null, primary key
#  notes         :text
#  occurred_at   :datetime         not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  client_id     :uuid             not null
#  counted_by_id :uuid             not null
#  shift_id      :uuid
#  witness_id    :uuid             not null
#
# Indexes
#
#  index_mar_counts_on_client_id      (client_id)
#  index_mar_counts_on_counted_by_id  (counted_by_id)
#  index_mar_counts_on_shift_id       (shift_id)
#  index_mar_counts_on_witness_id     (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (counted_by_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#  fk_rails_...  (witness_id => employees.id)
#
FactoryBot.define do
  factory :mar_count, class: "Mar::Count" do
    client
    counted_by factory: [:employee, :employed]
    witness factory: [:employee, :employed]
    occurred_at { Time.current }
  end

  factory :mar_count_line, class: "Mar::CountLine" do
    count factory: :mar_count
    prescription { association(:prescription, client: count.client) }
    expected { 10 }
    counted { 10 }
  end
end
