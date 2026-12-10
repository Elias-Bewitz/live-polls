package dev.livepolls.pollapi.poll;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PollRepository extends JpaRepository<Poll, Long> {

    @EntityGraph(attributePaths = "options")
    List<Poll> findAllByOrderByCreatedAtDesc();

    /** Atomic increment, so concurrent votes from several replicas never get lost. */
    @Modifying
    @Query("update PollOption o set o.votes = o.votes + 1 where o.id = :optionId and o.poll.id = :pollId")
    int incrementVotes(@Param("pollId") long pollId, @Param("optionId") long optionId);
}
