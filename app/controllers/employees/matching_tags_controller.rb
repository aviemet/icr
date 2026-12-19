class Employees::MatchingTagsController < Employees::BaseController
  before_action :authorize_employee_update!

  strong_params :matching_tags, permit: [{ matching_tag_ids: [] }]

  # @route PATCH /employees/:employee_slug/matching_tags (employee_matching_tags)
  # @route PUT /employees/:employee_slug/matching_tags (employee_matching_tags)
  def update
    tag_ids = Array(matching_tags_params[:matching_tag_ids]).compact_blank
    employee.matching_tags = MatchingTag.assignable_for(employee.matching_tags, tag_ids)
    redirect_to_employee_tab("profile")
  end
end
