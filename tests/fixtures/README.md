# 주차학습 목록 조회

`GET https://canvas.ssu.ac.kr/learningx/api/v1/courses/{course_id}/modules?include_detail=true`

`{course_id}`에는 주차학습 페이지 경로 `/courses/{course_id}/external_tools/71`의 과목 ID를 넣는다. 확장 프로그램은 `include_detail=true`로 자료 정보를 함께 요청한다. `xn_api_token` 쿠키가 있으면 그 값을 `Authorization: Bearer <token>` 헤더에 담는다.

응답은 주차별 배열이며 각 주차의 `module_items`에 학습 항목이 들어 있다. 샘플에는 관찰한 7개 유형을 가상의 한 주차에 하나씩 담았다. 아래 필드명과 중첩 위치는 숭실대 LearningX 응답에서 관찰했다. ID, 일정, 상태, URL은 테스트용 가상 값이다. [응답 샘플](./course-detail.sample.json)

## 샘플에 보존한 필드

| 용도 | 살펴볼 필드 |
| --- | --- |
| 주차별 목록 구성 | 주차의 `week_position`, 항목의 `position`과 `indent`, 상세 정보의 `lesson_position` |
| 항목과 콘텐츠 연결 | `module_item_id`는 목록의 항목을, `content_id`는 연결된 콘텐츠를 가리킨다. 팝업 스크립트는 제목 링크 끝의 번호를 `module_item_id`와 대조한다. |
| 공개 여부와 학습 상태 | `published`는 공개 여부다. 완료 여부를 표시할 때는 `completed`와 `completion_determinable`을 함께 살펴본다. |
| 학습 일정 | `content_data`의 `unlock_at`, `due_at`, `lock_at`에 시작·마감·종료 시각 예시를 담았다. 출결 항목에는 `use_attendance`와 `late_at`도 있다. |
| 화상 수업과 스마트 출결 | 화상 수업에는 `schedule_time`, `duration`, `join_url`, `meeting_started`, `meeting_ended`가 있다. 스마트 출결에는 `qr_mode`, `closed`가 있다. |
| 평가 정보 | 퀴즈의 `quiz_question_count`로 문항 수를, 퀴즈와 과제의 `points_possible`로 배점을 표현한다. |

## 참고 명세

Canvas 공식 문서는 모듈의 순서·들여쓰기·공개 여부와 과제의 시작·마감·종료 시각을 설명한다. [Canvas Modules API](https://developerdocs.instructure.com/services/canvas/resources/modules) · [Canvas Assignments API](https://developerdocs.instructure.com/services/canvas/resources/assignments)

숭실대 LearningX의 이 경로에 대한 공식 응답 스키마는 공개 자료에서 확인하지 못했다. 같은 경로와 파일 메타데이터를 사용하는 구현 사례가 있으며, LearningX 학습자 매뉴얼에서는 주차별 학습 완료와 출결 상태의 화면상 용도를 확인할 수 있다. [숭실대 LMS 연동 사례](https://github.com/ghdtjdwn/ssuMCP/blob/main/docs/adr/0033-lms-material-zip-export.md) · [고려대학교 LearningX 학습자 매뉴얼](https://digital.korea.ac.kr/ic/LMS_manual_student.do)
