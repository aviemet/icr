class IspTemplateObjectiveSerializer < ApplicationSerializer
  attributes(
    :isp_template_id,
    :title,
    :category,
    :description,
    :position,
  )
end
