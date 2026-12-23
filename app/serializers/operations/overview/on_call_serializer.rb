class Operations::Overview::OnCallSerializer < BaseSerializer
  attributes(
    recent_count: { type: :integer },
    escalated_count: { type: :integer },
  )

  type :string
  def window_start
    @object.window_start.iso8601
  end

  type :string
  def window_end
    @object.window_end.iso8601
  end
end
