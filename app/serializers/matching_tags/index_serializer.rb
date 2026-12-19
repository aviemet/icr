class MatchingTags::IndexSerializer < MatchingTagSerializer
  include Persisted

  type :number, optional: false
  def clients_count
    @object.client_matching_taggings.size
  end

  type :number, optional: false
  def employees_count
    @object.employee_matching_taggings.size
  end
end
