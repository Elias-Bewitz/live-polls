package dev.livepolls.pollapi.poll;

import dev.livepolls.pollapi.poll.PollDtos.CreatePollRequest;
import dev.livepolls.pollapi.poll.PollDtos.PollDto;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PollService {

    private final PollRepository polls;

    public PollService(PollRepository polls) {
        this.polls = polls;
    }

    @Transactional(readOnly = true)
    public List<PollDto> list() {
        return polls.findAllByOrderByCreatedAtDesc().stream().map(PollDto::from).toList();
    }

    @Transactional(readOnly = true)
    public PollDto get(long id) {
        return PollDto.from(find(id));
    }

    @Transactional
    public PollDto create(CreatePollRequest request) {
        List<String> options = request.options().stream().map(String::trim).toList();
        return PollDto.from(polls.save(new Poll(request.question().trim(), options)));
    }

    @Transactional
    public PollDto vote(long pollId, long optionId) {
        if (polls.incrementVotes(pollId, optionId) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Option not found in poll");
        }
        return get(pollId);
    }

    @Transactional
    public void delete(long id) {
        polls.delete(find(id));
    }

    private Poll find(long id) {
        return polls.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Poll not found"));
    }
}
