# == Schema Information
#
# Table name: mar_count_lines
#
#  id                 :uuid             not null, primary key
#  counted            :decimal(, )      not null
#  discrepancy        :decimal(, )      default(0.0), not null
#  expected           :decimal(, )      not null
#  explanation        :text
#  resolution         :text
#  resolved_at        :datetime
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  count_id           :uuid             not null
#  incident_report_id :uuid
#  prescription_id    :uuid             not null
#
# Indexes
#
#  index_mar_count_lines_on_count_id            (count_id)
#  index_mar_count_lines_on_incident_report_id  (incident_report_id)
#  index_mar_count_lines_on_prescription_id     (prescription_id)
#
# Foreign Keys
#
#  fk_rails_...  (count_id => mar_counts.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#
class Mar::CountLineSerializer < ApplicationSerializer
  object_as :count_line, model: "Mar::CountLine"

  attributes(
    :count_id,
    :prescription_id,
    :expected,
    :counted,
    :discrepancy,
    :explanation,
    :resolved_at,
    :resolution,
    :incident_report_id,
  )
end
